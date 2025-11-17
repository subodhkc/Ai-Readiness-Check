import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { errorLogger, getErrorMessage } from '@/lib/error-logger';
import { rateLimit, RATE_LIMITS, getRateLimitHeaders, getIdentifier } from '@/lib/rate-limit';
import { compare } from 'bcryptjs';
import { deleteAccountSchema } from '@/lib/validation-schemas';

/**
 * GDPR Account Deletion API Route
 *
 * DELETE /api/user/delete-account
 *
 * Permanently deletes user account and all associated data:
 * - User profile
 * - Assessments (cascade deletes responses, scores, PDFs)
 * - Subscriptions
 * - Activity logs
 *
 * Requires password confirmation for security
 * Rate limited to prevent abuse
 */
export async function DELETE(request: NextRequest) {
  let user: Awaited<ReturnType<typeof getCurrentUser>> | null = null;

  try {
    // Check authentication
    user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Rate limiting - 3 attempts per hour
    const identifier = getIdentifier(request, user.id);
    const rateLimitResult = rateLimit(identifier, {
      maxRequests: 3,
      windowMs: 60 * 60 * 1000, // 1 hour
    });

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Too many deletion requests. Please try again later.' },
        {
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validation = deleteAccountSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validation.error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
        { status: 400 }
      );
    }

    const { password, confirmation } = validation.data;

    // Verify password
    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        passwordHash: true,
      },
    });

    if (!userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const isPasswordValid = await compare(password, userData.passwordHash);

    if (!isPasswordValid) {
      errorLogger.warn('Account deletion failed: Invalid password', {
        userId: user.id,
      });

      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      );
    }

    // Get counts for logging
    const stats = await prisma.$transaction([
      prisma.assessment.count({ where: { userId: user.id } }),
      prisma.assessmentResponse.count({
        where: { assessment: { userId: user.id } },
      }),
      prisma.pdfExport.count({ where: { userId: user.id } }),
      prisma.subscription.count({ where: { userId: user.id } }),
    ]);

    const [assessmentCount, responseCount, pdfCount, subscriptionCount] = stats;

    // Log deletion attempt
    errorLogger.info('Account deletion initiated', {
      userId: user.id,
      email: userData.email,
      stats: {
        assessments: assessmentCount,
        responses: responseCount,
        pdfs: pdfCount,
        subscriptions: subscriptionCount,
      },
    });

    // Delete user and all associated data (cascade delete handled by Prisma schema)
    // Order matters for foreign key constraints
    const userId = user.id; // Store ID for use in transaction
    await prisma.$transaction(async (tx) => {
      // Delete admin activity logs (references user)
      await tx.adminActivityLog.deleteMany({
        where: { adminUserId: userId },
      });

      // Delete PDF exports (references assessments and user)
      await tx.pdfExport.deleteMany({
        where: { userId: userId },
      });

      // Delete assessment scores (references assessments)
      await tx.assessmentScore.deleteMany({
        where: {
          assessment: { userId: userId },
        },
      });

      // Delete assessment responses (references assessments)
      await tx.assessmentResponse.deleteMany({
        where: {
          assessment: { userId: userId },
        },
      });

      // Delete assessments
      await tx.assessment.deleteMany({
        where: { userId: userId },
      });

      // Delete subscriptions
      await tx.subscription.deleteMany({
        where: { userId: userId },
      });

      // Finally, delete the user
      await tx.user.delete({
        where: { id: userId },
      });
    });

    // Log successful deletion
    errorLogger.info('Account deleted successfully', {
      userId: user.id,
      email: userData.email,
      deletedAt: new Date().toISOString(),
    });

    // TODO: Send deletion confirmation email
    // This would typically be done here using your email service
    // await sendAccountDeletionConfirmation(userData.email);

    // TODO: Cancel any active Stripe subscriptions
    // This should be done to prevent future charges
    // if (stripeCustomerId) {
    //   await cancelStripeSubscriptions(stripeCustomerId);
    // }

    return NextResponse.json(
      {
        success: true,
        message: 'Account deleted successfully',
        deletedData: {
          assessments: assessmentCount,
          responses: responseCount,
          pdfs: pdfCount,
          subscriptions: subscriptionCount,
        },
      },
      {
        status: 200,
        headers: getRateLimitHeaders(rateLimitResult),
      }
    );
  } catch (error) {
    errorLogger.error('Failed to delete account', error, {}, user?.id);

    return NextResponse.json(
      {
        error: 'Failed to delete account',
        message: getErrorMessage(error),
      },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to check deletion eligibility
 * Returns information about what data will be deleted
 */
export async function GET(request: NextRequest) {
  let user: Awaited<ReturnType<typeof getCurrentUser>> | null = null;

  try {
    user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get counts of data that will be deleted
    const stats = await prisma.$transaction([
      prisma.assessment.count({ where: { userId: user.id } }),
      prisma.assessmentResponse.count({
        where: { assessment: { userId: user.id } },
      }),
      prisma.pdfExport.count({ where: { userId: user.id } }),
      prisma.subscription.count({ where: { userId: user.id } }),
    ]);

    const [assessmentCount, responseCount, pdfCount, subscriptionCount] = stats;

    // Check for active subscriptions
    const activeSubscription = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        status: 'active',
      },
      include: {
        plan: true,
      },
    });

    return NextResponse.json({
      eligible: true,
      warnings: activeSubscription
        ? ['You have an active subscription that will be cancelled']
        : [],
      dataToDelete: {
        assessments: assessmentCount,
        responses: responseCount,
        pdfs: pdfCount,
        subscriptions: subscriptionCount,
      },
      activeSubscription: activeSubscription
        ? {
            plan: activeSubscription.plan.displayName,
            status: activeSubscription.status,
            currentPeriodEnd: activeSubscription.currentPeriodEnd,
          }
        : null,
    });
  } catch (error) {
    errorLogger.error('Failed to check deletion eligibility', error, {}, user?.id);

    return NextResponse.json(
      {
        error: 'Failed to check deletion eligibility',
        message: getErrorMessage(error),
      },
      { status: 500 }
    );
  }
}
