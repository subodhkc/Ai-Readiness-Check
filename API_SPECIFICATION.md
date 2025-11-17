# HAIEC AI Readiness Scorecard - API Specification

## Overview

RESTful API design with JSON request/response format. All endpoints require authentication unless marked as public.

## Base URL
- Production: `https://aiready.haiec.com/api`
- Development: `http://localhost:3000/api`

## Authentication

All authenticated endpoints require a valid session cookie or Authorization header:
```
Authorization: Bearer <token>
```

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": { ... }
  }
}
```

## Endpoints

### 1. Authentication Endpoints

#### POST /api/auth/signup
Register a new user account.

**Public**: Yes

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "jobTitle": "CTO",
  "organizationName": "Acme Corp",
  "industry": "Technology",
  "companySize": "201-1000"
}
```

**Response**: 201 Created
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "message": "Verification email sent"
  }
}
```

#### POST /api/auth/signin
Authenticate user and create session.

**Public**: Yes

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "role": "user"
    },
    "session": {
      "expiresAt": "2024-01-15T12:00:00Z"
    }
  }
}
```

### 2. Assessment Endpoints

#### POST /api/assessments
Create a new assessment.

**Request Body**:
```json
{
  "title": "Q4 2024 AI Readiness",
  "impactProfile": "security_heavy"
}
```

**Response**: 201 Created
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Q4 2024 AI Readiness",
    "status": "in_progress",
    "impactProfile": "security_heavy",
    "startedAt": "2024-01-01T10:00:00Z"
  }
}
```

#### GET /api/assessments
List user's assessments.

**Query Parameters**:
- `status` (optional): Filter by status (in_progress, completed, archived)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "assessments": [
      {
        "id": "uuid",
        "title": "Q4 2024 AI Readiness",
        "status": "completed",
        "overallScore": 72.5,
        "completedAt": "2024-01-05T14:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 15,
      "pages": 2
    }
  }
}
```

#### GET /api/assessments/:id
Get detailed assessment information.

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Q4 2024 AI Readiness",
    "status": "completed",
    "impactProfile": "security_heavy",
    "startedAt": "2024-01-01T10:00:00Z",
    "completedAt": "2024-01-05T14:30:00Z",
    "organization": {
      "name": "Acme Corp",
      "industry": "Technology",
      "companySize": "201-1000"
    },
    "score": {
      "overall": 72.5,
      "category": "ready",
      "pillars": {
        "strategy": 75,
        "data": 68,
        "infrastructure": 80,
        "governance": 70,
        "talentCulture": 65,
        "useCaseReadiness": 77
      }
    }
  }
}
```

#### POST /api/assessments/:id/complete
Mark assessment as completed and trigger scoring.

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "assessmentId": "uuid",
    "status": "completed",
    "scoreId": "uuid"
  }
}
```

### 3. Questions Endpoints

#### GET /api/questions
Get all active assessment questions.

**Public**: Yes (for starting assessment)

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "questions": [
      {
        "id": "uuid",
        "pillar": "strategy",
        "questionText": "Has your organization defined a clear AI strategy aligned with business objectives?",
        "questionOrder": 1,
        "answerType": "rating",
        "answerOptions": {
          "min": 1,
          "max": 5,
          "labels": {
            "1": "Not at all",
            "5": "Fully implemented"
          }
        },
        "helpText": "Consider whether you have documented AI principles, use cases, and ROI frameworks."
      }
    ],
    "pillars": {
      "strategy": { "name": "Strategy", "questionCount": 3 },
      "data": { "name": "Data", "questionCount": 3 },
      "infrastructure": { "name": "Infrastructure", "questionCount": 3 },
      "governance": { "name": "Governance", "questionCount": 3 },
      "talentCulture": { "name": "Talent & Culture", "questionCount": 3 },
      "useCaseReadiness": { "name": "Use-Case Readiness", "questionCount": 3 }
    }
  }
}
```

### 4. Responses Endpoints

#### POST /api/responses
Submit or update assessment responses (batch or single).

**Request Body**:
```json
{
  "assessmentId": "uuid",
  "responses": [
    {
      "questionId": "uuid",
      "answerValue": 4
    },
    {
      "questionId": "uuid",
      "answerValue": 3,
      "answerText": "Additional context here"
    }
  ]
}
```

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "saved": 2,
    "progress": {
      "answered": 12,
      "total": 18,
      "percentage": 67
    }
  }
}
```

#### GET /api/responses/:assessmentId
Get all responses for an assessment.

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "assessmentId": "uuid",
    "responses": [
      {
        "questionId": "uuid",
        "pillar": "strategy",
        "answerValue": 4,
        "answeredAt": "2024-01-02T10:00:00Z"
      }
    ]
  }
}
```

### 5. Scoring Endpoints

#### POST /api/scoring/calculate
Calculate scores for an assessment.

**Request Body**:
```json
{
  "assessmentId": "uuid"
}
```

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "scoreId": "uuid",
    "overallScore": 72.5,
    "readinessCategory": "ready",
    "pillarScores": {
      "strategy": 75,
      "data": 68,
      "infrastructure": 80,
      "governance": 70,
      "talentCulture": 65,
      "useCaseReadiness": 77
    },
    "riskHotspots": [
      {
        "pillar": "talentCulture",
        "severity": "medium",
        "message": "Consider investing in AI training programs"
      }
    ],
    "executiveTakeaways": [
      "Strong infrastructure foundation in place",
      "Data governance practices need enhancement",
      "Talent development should be prioritized"
    ],
    "recommendedActions": [
      {
        "priority": "high",
        "pillar": "data",
        "action": "Implement data quality monitoring",
        "impact": "Improve data readiness by 15-20%"
      }
    ]
  }
}
```

#### GET /api/scoring/:assessmentId
Get existing score details.

**Response**: Same as calculate endpoint

### 6. PDF Generation Endpoints

#### POST /api/pdf/generate
Generate PDF report for assessment.

**Request Body**:
```json
{
  "assessmentId": "uuid",
  "pdfType": "pro"
}
```

**Response**: 202 Accepted
```json
{
  "success": true,
  "data": {
    "pdfId": "uuid",
    "status": "generating",
    "estimatedTime": 30
  }
}
```

#### GET /api/pdf/:id/download
Download generated PDF.

**Response**: 200 OK (PDF file stream)
Headers:
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="ai-readiness-report.pdf"
```

#### GET /api/pdf/:id/status
Check PDF generation status.

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "status": "completed",
    "downloadUrl": "/api/pdf/uuid/download",
    "expiresAt": "2024-01-08T10:00:00Z"
  }
}
```

### 7. Billing Endpoints

#### GET /api/billing/plans
Get available subscription plans.

**Public**: Yes

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "plans": [
      {
        "id": "uuid",
        "name": "free",
        "displayName": "Free",
        "price": 0,
        "features": [
          "Basic assessment",
          "1-page PDF summary",
          "Email support"
        ],
        "limits": {
          "assessmentsPerMonth": 1,
          "pdfExportsPerDay": 3
        }
      },
      {
        "id": "uuid",
        "name": "pro",
        "displayName": "Professional",
        "price": 49,
        "stripePriceId": "price_xxx",
        "features": [
          "Unlimited assessments",
          "Enhanced 5-page PDF reports",
          "Trend analysis",
          "Priority support"
        ],
        "limits": {
          "assessmentsPerMonth": -1,
          "pdfExportsPerDay": 50
        }
      },
      {
        "id": "uuid",
        "name": "cto",
        "displayName": "CTO Edition",
        "price": 99,
        "stripePriceId": "price_yyy",
        "features": [
          "Everything in Pro",
          "Enterprise PDF with benchmarks",
          "Multi-department comparison",
          "Dedicated support",
          "Custom branding"
        ],
        "limits": {
          "assessmentsPerMonth": -1,
          "pdfExportsPerDay": -1
        }
      }
    ]
  }
}
```

#### POST /api/billing/create-checkout
Create Stripe checkout session.

**Request Body**:
```json
{
  "planId": "uuid",
  "successUrl": "https://aiready.haiec.com/dashboard",
  "cancelUrl": "https://aiready.haiec.com/pricing"
}
```

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "sessionId": "cs_xxx",
    "url": "https://checkout.stripe.com/..."
  }
}
```

#### POST /api/billing/create-portal
Create Stripe customer portal session.

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "url": "https://billing.stripe.com/..."
  }
}
```

#### POST /api/billing/webhook
Stripe webhook handler.

**Public**: Yes (Stripe signature verification)

**Headers**:
```
stripe-signature: xxx
```

**Response**: 200 OK

### 8. Admin Endpoints

#### GET /api/admin/dashboard
Get admin dashboard statistics.

**Auth**: Admin role required

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalUsers": 1250,
      "totalAssessments": 3420,
      "completedAssessments": 2890,
      "activeSubscriptions": 340,
      "revenue": {
        "monthly": 16660,
        "total": 89450
      }
    },
    "recentActivity": [...],
    "popularPillars": {...}
  }
}
```

#### GET /api/admin/users
List all users with filtering.

**Query Parameters**:
- `search`: Search by name/email
- `role`: Filter by role
- `page`, `limit`: Pagination

#### POST /api/admin/questions
Create new assessment question.

**Request Body**:
```json
{
  "pillar": "strategy",
  "questionText": "New question text",
  "questionOrder": 19,
  "weight": 1.0,
  "answerType": "rating",
  "answerOptions": {...},
  "helpText": "Guidance text"
}
```

#### GET /api/admin/analytics
Get aggregate insights and analytics.

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "averageScores": {
      "overall": 68.5,
      "byPillar": {...},
      "byIndustry": {...},
      "byCompanySize": {...}
    },
    "completionRates": {...},
    "conversionRates": {...}
  }
}
```

### 9. Benchmarking Endpoints

#### GET /api/benchmarks/industry
Get industry benchmark data.

**Query Parameters**:
- `industry`: Industry name
- `companySize`: Company size range

**Response**: 200 OK
```json
{
  "success": true,
  "data": {
    "industry": "Technology",
    "companySize": "201-1000",
    "benchmarks": {
      "averageScore": 71.2,
      "pillarAverages": {...},
      "percentiles": {
        "25": 62,
        "50": 71,
        "75": 82,
        "90": 88
      }
    },
    "sampleSize": 456
  }
}
```

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `AUTH_REQUIRED` | 401 | Authentication required |
| `INVALID_CREDENTIALS` | 401 | Invalid email or password |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Input validation failed |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `PLAN_LIMIT_EXCEEDED` | 403 | Plan limit reached |
| `SERVER_ERROR` | 500 | Internal server error |
| `DATABASE_ERROR` | 500 | Database operation failed |

## Rate Limiting

- **Default**: 100 requests/minute per IP
- **Authenticated**: 200 requests/minute per user
- **PDF Generation**: 3/day (free), 50/day (pro), unlimited (cto)

Headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1704110400
```

## Webhooks

### Stripe Webhook Events
- `checkout.session.completed` - Subscription created
- `customer.subscription.updated` - Subscription modified
- `customer.subscription.deleted` - Subscription canceled
- `invoice.payment_succeeded` - Payment successful
- `invoice.payment_failed` - Payment failed

## Versioning

Current API version: v1

Future versions will be accessed via:
- URL: `/api/v2/...`
- Header: `API-Version: 2`
