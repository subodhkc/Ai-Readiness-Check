import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { errorLogger, getErrorMessage } from '@/lib/error-logger';
import { rateLimit, RATE_LIMITS, getRateLimitHeaders, getIdentifier } from '@/lib/rate-limit';

/**
 * GDPR Data Export API Route
 *
 * GET /api/user/export-data
 *
 * Exports all user data as JSON including:
 * - User profile
 * - Organization details
 * - Assessments
 * - Assessment responses
 * - Assessment scores
 * - PDF exports
 * - Subscription information
 *
 * Rate limited to prevent abuse
 */
export async function GET(request: NextRequest) {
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

    // Rate limiting - 5 exports per hour
    const identifier = getIdentifier(request, user.id);
    const rateLimitResult = rateLimit(identifier, {
      maxRequests: 5,
      windowMs: 60 * 60 * 1000, // 1 hour
    });

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Too many export requests. Please try again later.' },
        {
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    // Fetch all user data
    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        jobTitle: true,
        role: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        lastLoginAt: true,
        metadata: true,
        organization: {
          select: {
            id: true,
            name: true,
            industry: true,
            companySize: true,
            country: true,
            website: true,
            createdAt: true,
          },
        },
        assessments: {
          select: {
            id: true,
            title: true,
            status: true,
            impactProfile: true,
            startedAt: true,
            completedAt: true,
            createdAt: true,
            responses: {
              select: {
                id: true,
                questionId: true,
                answerValue: true,
                answerText: true,
                answeredAt: true,
                question: {
                  select: {
                    questionText: true,
                    pillar: true,
                  },
                },
              },
            },
            scores: {
              select: {
                id: true,
                overallScore: true,
                readinessCategory: true,
                pillarScores: true,
                riskHotspots: true,
                executiveTakeaways: true,
                recommendedActions: true,
                calculatedAt: true,
              },
            },
          },
        },
        pdfExports: {
          select: {
            id: true,
            assessmentId: true,
            pdfType: true,
            generatedAt: true,
            downloadCount: true,
          },
        },
        subscriptions: {
          select: {
            id: true,
            status: true,
            currentPeriodStart: true,
            currentPeriodEnd: true,
            cancelAtPeriodEnd: true,
            createdAt: true,
            plan: {
              select: {
                name: true,
                displayName: true,
                priceMonthly: true,
              },
            },
          },
        },
      },
    });

    if (!userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Create export package
    const exportData = {
      exportDate: new Date().toISOString(),
      exportVersion: '1.0',
      user: {
        profile: {
          id: userData.id,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          jobTitle: userData.jobTitle,
          role: userData.role,
          emailVerified: userData.emailVerified,
          createdAt: userData.createdAt,
          lastLoginAt: userData.lastLoginAt,
        },
        organization: userData.organization,
        metadata: userData.metadata,
      },
      assessments: {
        total: userData.assessments.length,
        data: userData.assessments.map((assessment) => ({
          id: assessment.id,
          title: assessment.title,
          status: assessment.status,
          impactProfile: assessment.impactProfile,
          startedAt: assessment.startedAt,
          completedAt: assessment.completedAt,
          createdAt: assessment.createdAt,
          responses: assessment.responses.map((response) => ({
            questionText: response.question.questionText,
            pillar: response.question.pillar,
            answer: response.answerValue,
            answerText: response.answerText,
            answeredAt: response.answeredAt,
          })),
          score: assessment.scores
            ? {
                overallScore: assessment.scores.overallScore,
                readinessCategory: assessment.scores.readinessCategory,
                pillarScores: assessment.scores.pillarScores,
                riskHotspots: assessment.scores.riskHotspots,
                executiveTakeaways: assessment.scores.executiveTakeaways,
                recommendedActions: assessment.scores.recommendedActions,
                calculatedAt: assessment.scores.calculatedAt,
              }
            : null,
        })),
      },
      pdfExports: {
        total: userData.pdfExports.length,
        data: userData.pdfExports,
      },
      subscriptions: {
        total: userData.subscriptions.length,
        current: userData.subscriptions.find((sub) => sub.status === 'active'),
        history: userData.subscriptions,
      },
      gdprRights: {
        rightToAccess: 'You have accessed your data via this export',
        rightToRectification: 'You can update your data in Account Settings',
        rightToErasure: 'You can delete your account in Account Settings',
        rightToDataPortability: 'This export provides your data in JSON format',
        rightToObject: 'Contact support@haiec.com to object to data processing',
      },
    };

    // Log the export for audit purposes
    errorLogger.info('User data exported', { userId: user.id });

    // Return as downloadable JSON file
    return new NextResponse(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="haiec-data-export-${user.id}-${Date.now()}.json"`,
        ...getRateLimitHeaders(rateLimitResult),
      },
    });
  } catch (error) {
    errorLogger.error('Failed to export user data', error, {}, user?.id);

    return NextResponse.json(
      {
        error: 'Failed to export data',
        message: getErrorMessage(error),
      },
      { status: 500 }
    );
  }
}
