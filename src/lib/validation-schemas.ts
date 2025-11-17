import { z } from 'zod';
import { isValidEmail, isValidUUID, validatePassword } from './utils';

/**
 * Validation Schemas using Zod
 *
 * Provides type-safe validation for all API inputs
 */

// =======================
// Authentication Schemas
// =======================

export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().refine(
    (password) => validatePassword(password).isValid,
    (password) => ({
      message: validatePassword(password).errors[0] || 'Invalid password',
    })
  ),
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  jobTitle: z.string().max(150).optional(),
  organizationName: z.string().min(1, 'Organization name is required').max(255),
  industry: z.string().max(100).optional(),
  companySize: z.enum(['1-50', '51-200', '201-1000', '1001-5000', '5000+']).optional(),
  country: z.string().max(100).optional(),
});

export const signinSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().refine(
    (password) => validatePassword(password).isValid,
    (password) => ({
      message: validatePassword(password).errors[0] || 'Invalid password',
    })
  ),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});

// =======================
// Assessment Schemas
// =======================

export const createAssessmentSchema = z.object({
  title: z.string().max(255).optional(),
  impactProfile: z.enum(['security_heavy', 'innovation_heavy', 'balanced']).default('balanced'),
  organizationId: z.string().uuid().optional(),
});

export const updateAssessmentSchema = z.object({
  title: z.string().max(255).optional(),
  status: z.enum(['in_progress', 'completed', 'archived']).optional(),
  impactProfile: z.enum(['security_heavy', 'innovation_heavy', 'balanced']).optional(),
});

export const completeAssessmentSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
});

// =======================
// Response Schemas
// =======================

export const submitResponseSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  questionId: z.string().uuid('Invalid question ID'),
  answerValue: z.number().int().min(1).max(5).optional(),
  answerText: z.string().max(1000).optional(),
});

export const submitMultipleResponsesSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  responses: z.array(
    z.object({
      questionId: z.string().uuid('Invalid question ID'),
      answerValue: z.number().int().min(1).max(5).optional(),
      answerText: z.string().max(1000).optional(),
    })
  ),
});

// =======================
// PDF Generation Schemas
// =======================

export const generatePdfSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  pdfType: z.enum(['free', 'pro', 'cto']).optional(),
});

// =======================
// Admin Schemas
// =======================

export const createQuestionSchema = z.object({
  pillar: z.enum(['strategy', 'data', 'infrastructure', 'governance', 'talent_culture', 'use_case_readiness']),
  questionText: z.string().min(10, 'Question must be at least 10 characters').max(500),
  questionOrder: z.number().int().positive(),
  weight: z.number().min(0).max(10).default(1),
  answerType: z.enum(['rating', 'multiple_choice', 'boolean']).default('rating'),
  answerOptions: z.any().optional(),
  helpText: z.string().max(1000).optional(),
  isActive: z.boolean().default(true),
});

export const updateQuestionSchema = createQuestionSchema.partial();

export const updateUserSchema = z.object({
  email: z.string().email().optional(),
  firstName: z.string().max(100).optional(),
  lastName: z.string().max(100).optional(),
  jobTitle: z.string().max(150).optional(),
  role: z.enum(['user', 'admin', 'super_admin']).optional(),
  emailVerified: z.boolean().optional(),
});

// =======================
// Billing Schemas
// =======================

export const createCheckoutSchema = z.object({
  planName: z.enum(['free', 'pro', 'cto']),
  billingCycle: z.enum(['monthly', 'yearly']).default('monthly'),
});

// =======================
// User Profile Schemas
// =======================

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  jobTitle: z.string().max(150).optional(),
  organizationId: z.string().uuid().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().refine(
    (password) => validatePassword(password).isValid,
    (password) => ({
      message: validatePassword(password).errors[0] || 'Invalid password',
    })
  ),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Password is required for account deletion'),
  confirmation: z.literal('DELETE', {
    errorMap: () => ({ message: 'You must type DELETE to confirm' }),
  }),
});

// =======================
// Helper Functions
// =======================

/**
 * Validate UUID (standalone function for middleware)
 */
export function validateUUID(uuid: string): boolean {
  return isValidUUID(uuid);
}

/**
 * Validate email (standalone function for middleware)
 */
export function validateEmail(email: string): boolean {
  return isValidEmail(email);
}

/**
 * Safe parse with error handling
 */
export function safeValidate<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: string[] } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors = result.error.errors.map((err) => {
    const path = err.path.join('.');
    return path ? `${path}: ${err.message}` : err.message;
  });

  return { success: false, errors };
}

// =======================
// Type Exports
// =======================

export type SignupInput = z.infer<typeof signupSchema>;
export type SigninInput = z.infer<typeof signinSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
export type UpdateAssessmentInput = z.infer<typeof updateAssessmentSchema>;
export type SubmitResponseInput = z.infer<typeof submitResponseSchema>;
export type GeneratePdfInput = z.infer<typeof generatePdfSchema>;
export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
