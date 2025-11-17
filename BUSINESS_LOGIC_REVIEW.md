# HAIEC AI Readiness Scorecard - Business Logic Review

## Executive Summary
The HAIEC AI Readiness Scorecard implementation has several critical issues across assessment logic, data consistency, subscription management, and access control. These issues could lead to scoring errors, data integrity problems, revenue leakage, and security vulnerabilities.

---

# CRITICAL ISSUES

## 1. ASSESSMENT LOGIC

### 1.1 CRITICAL: No Free Plan Assignment on User Signup
**Severity: CRITICAL**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/auth/signup/route.ts`

**Issue:**
When users sign up, NO subscription is created. Users get no default plan, which means:
- Users cannot access assessments (no plan with limits)
- Feature gates based on plan will fail
- Revenue tracking is broken (free users not tracked)

**Current Code (signup/route.ts, lines 40-49):**
```typescript
const user = await prisma.user.create({
  data: {
    email,
    passwordHash,
    firstName,
    lastName,
    organizationId,
    role: 'USER'
  }
});
```

**Missing:** Should create a default FREE plan subscription

**Recommendation:**
```typescript
// After user creation, add:
const freePlan = await prisma.plan.findUnique({
  where: { name: 'FREE' }
});

if (freePlan) {
  await prisma.subscription.create({
    data: {
      userId: user.id,
      planId: freePlan.id,
      status: 'ACTIVE'
    }
  });
}
```

---

### 1.2 CRITICAL: No PDF Access Control by Plan
**Severity: CRITICAL**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/pdf/generate/route.ts`

**Issue:**
The PDF generation endpoint does NOT verify if the user has access to the requested PDF type based on their subscription plan. Any user can request 'pro' or 'cto' PDFs regardless of their plan.

**Current Code (lines 15-50):**
```typescript
export async function POST(request: Request) {
  // ... auth check ...
  const { assessmentId, pdfType } = body;
  // NO check if user can access this PDF type!
  
  switch (pdfType) {
    case 'pro':
      pdfHtml = await generateProPDF(assessment as any);
      break;
    case 'cto':
      pdfHtml = await generateCTOPDF(assessment as any);
      break;
    default:
      pdfHtml = await generateFreePDF(assessment as any);
  }
}
```

**Recommendation:**
Add plan-based access control:
```typescript
const user = await prisma.user.findUnique({
  where: { id: session.user.id },
  include: {
    subscriptions: {
      where: { status: 'ACTIVE' },
      include: { plan: true },
      take: 1
    }
  }
});

const userPlan = user?.subscriptions[0]?.plan?.name || 'FREE';

// Check access
const allowedPdfTypes: Record<string, string[]> = {
  'FREE': ['free'],
  'PRO': ['free', 'pro'],
  'CTO': ['free', 'pro', 'cto']
};

if (!allowedPdfTypes[userPlan]?.includes(pdfType)) {
  return NextResponse.json(
    { success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } },
    { status: 403 }
  );
}
```

---

### 1.3 CRITICAL: No Plan Limit Enforcement
**Severity: CRITICAL**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/assessments/route.ts`
- `/home/user/Court-Case-Packet/src/app/api/pdf/generate/route.ts`

**Issue:**
Plan limits are stored in database but NEVER enforced:
- `assessmentsPerMonth` limit not checked
- `pdfExportsPerDay` limit not checked
- Free plan users can create unlimited assessments (limit should be 1/month)

**Current Code (assessments/route.ts, lines 66-93):**
```typescript
export async function POST(request: Request) {
  // ... auth ...
  const assessment = await prisma.assessment.create({
    // NO limit check!
  });
}
```

**Recommendation:**
Add enforcement before creation:
```typescript
// Get user's active subscription
const subscription = await prisma.subscription.findFirst({
  where: { userId: session.user.id, status: 'ACTIVE' },
  include: { plan: true }
});

const plan = subscription?.plan;
if (!plan) {
  return NextResponse.json(
    { success: false, error: { code: 'NO_SUBSCRIPTION', message: 'No active subscription' } },
    { status: 403 }
  );
}

// Check monthly limit
if ((plan.limits as any).assessmentsPerMonth > 0) {
  const thisMonth = new Date();
  thisMonth.setDate(1);
  
  const assessmentCount = await prisma.assessment.count({
    where: {
      userId: session.user.id,
      createdAt: { gte: thisMonth }
    }
  });
  
  if (assessmentCount >= (plan.limits as any).assessmentsPerMonth) {
    return NextResponse.json(
      { success: false, error: { code: 'LIMIT_EXCEEDED', message: 'Monthly assessment limit reached' } },
      { status: 429 }
    );
  }
}
```

---

### 1.4 HIGH: No Duplicate Assessment Prevention
**Severity: HIGH**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/assessments/route.ts`

**Issue:**
Users can create unlimited duplicate assessments with the same data, potentially inflating statistics or creating confusion.

**Recommendation:**
Add business logic to prevent rapid duplicates:
```typescript
// Check if user has an incomplete assessment within last hour
const recentIncomplete = await prisma.assessment.findFirst({
  where: {
    userId: session.user.id,
    status: 'IN_PROGRESS',
    startedAt: { gte: new Date(Date.now() - 60 * 60 * 1000) }
  }
});

if (recentIncomplete) {
  return NextResponse.json(
    { success: false, error: { code: 'DUPLICATE_ATTEMPT', message: 'An incomplete assessment already exists' } },
    { status: 400 }
  );
}
```

---

### 1.5 MEDIUM: Incomplete Assessment Handling
**Severity: MEDIUM**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/assessments/[id]/complete/route.ts`

**Issue:**
No validation that all questions have been answered before marking assessment complete. Users can complete assessments with missing responses.

**Current Code (lines 42-58):**
```typescript
for (const pillar of pillars) {
  const pillarResponses = assessment.responses.filter(r => r.question.pillar === pillar);
  if (pillarResponses.length > 0) {
    pillarScoresMap[pillar] = calculatePillarScore(...);
  } else {
    pillarScoresMap[pillar] = 0;  // Sets score to 0, no validation error!
  }
}
```

**Problem:** Allows assessments with 0/18 answers to be scored

**Recommendation:**
```typescript
// Count required vs answered questions
const allActiveQuestions = await prisma.assessmentQuestion.findMany({
  where: { isActive: true }
});

if (assessment.responses.length < allActiveQuestions.length) {
  return NextResponse.json(
    { success: false, error: { code: 'INCOMPLETE', message: 'Not all questions answered' } },
    { status: 400 }
  );
}
```

---

## 2. SCORING LOGIC ISSUES

### 2.1 MEDIUM: Invalid Score Handling
**Severity: MEDIUM**
**Files:**
- `/home/user/Court-Case-Packet/src/lib/scoring.ts` (lines 212-221)

**Issue:**
`calculatePillarScore()` assumes all responses have valid `answerValue` integers, but the code doesn't validate:
```typescript
export function calculatePillarScore(
  responses: { answerValue: number; weight: number }[]
): number {
  if (responses.length === 0) return 0;
  
  const totalWeight = responses.reduce((sum, r) => sum + r.weight, 0);
  const weightedSum = responses.reduce((sum, r) => sum + (r.answerValue * r.weight), 0);
  const maxPossibleScore = totalWeight * 5; // Assumes 1-5 scale
  
  return normalizeScore(weightedSum, maxPossibleScore);
}
```

**Problem:** 
- `answerValue` can be 0 or undefined (from null responses)
- No validation that answers are in 1-5 range
- `normalizeScore()` divides by maxScore without checking 0

**Recommendation:**
```typescript
export function calculatePillarScore(
  responses: { answerValue: number; weight: number }[]
): number {
  if (responses.length === 0) return 0;
  
  // Validate each response
  const validResponses = responses.filter(r => {
    if (r.answerValue === null || r.answerValue === undefined) return false;
    if (r.answerValue < 1 || r.answerValue > 5) return false;
    return true;
  });
  
  if (validResponses.length === 0) return 0;
  
  const totalWeight = validResponses.reduce((sum, r) => sum + r.weight, 0);
  const weightedSum = validResponses.reduce((sum, r) => sum + (r.answerValue * r.weight), 0);
  const maxPossibleScore = totalWeight * 5;
  
  return normalizeScore(weightedSum, maxPossibleScore);
}
```

---

### 2.2 MEDIUM: Risk Hotspot Logic Incomplete
**Severity: MEDIUM**
**Files:**
- `/home/user/Court-Case-Packet/src/lib/scoring.ts` (lines 44-67)

**Issue:**
Risk hotspots are only identified for scores < 40 (high) and < 60 (medium), but low severity is never added:

```typescript
export function identifyRiskHotspots(pillarScores: Record<Pillar, number>): RiskHotspot[] {
  const hotspots: RiskHotspot[] = [];

  Object.entries(pillarScores).forEach(([pillar, score]) => {
    if (score < 40) {
      hotspots.push({
        pillar: pillar as Pillar,
        severity: 'high',
        message: getPillarRiskMessage(pillar as Pillar, 'high')
      });
    } else if (score < 60) {
      hotspots.push({
        pillar: pillar as Pillar,
        severity: 'medium',
        message: getPillarRiskMessage(pillar as Pillar, 'medium')
      });
    }
    // No 'low' severity handling!
  });

  return hotspots;
}
```

**Problem:** Low-risk areas (60-75) are not identified, but `getRiskMessage()` has messages for 'high' and 'medium' only.

**Recommendation:**
Either remove low severity from interface or implement it:
```typescript
} else if (score < 75) {
  hotspots.push({
    pillar: pillar as Pillar,
    severity: 'low',
    message: getPillarRiskMessage(pillar as Pillar, 'low')
  });
}
```

---

### 2.3 MEDIUM: Pillar Weight Inconsistency
**Severity: MEDIUM**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/assessments/[id]/complete/route.ts` (line 64)

**Issue:**
Pillar weights are hardcoded as 1.0 instead of using question weights:

```typescript
const pillarScoresArray = Object.entries(pillarScoresMap).map(([pillar, score]) => ({
  pillar: pillar as any,
  score: score as number,
  weight: 1.0  // All pillars weighted equally!
}));
```

**Problem:** Questions have different weights (1.0 to 1.4) but pillar weights are always 1.0, so question weights are inconsistent with pillar weighting.

**Recommendation:**
Calculate pillar weights from question weights:
```typescript
const pillarWeights: Record<string, number> = {};
const pillars = ['STRATEGY', 'DATA', 'INFRASTRUCTURE', 'GOVERNANCE', 'TALENT_CULTURE', 'USE_CASE_READINESS'];

for (const pillar of pillars) {
  const pillarQuestions = assessment.responses
    .filter(r => r.question.pillar === pillar)
    .map(r => r.question.weight);
  
  const avgWeight = pillarQuestions.length > 0
    ? pillarQuestions.reduce((a, b) => a + b, 0) / pillarQuestions.length
    : 1.0;
  
  pillarWeights[pillar] = avgWeight;
}

const pillarScoresArray = Object.entries(pillarScoresMap).map(([pillar, score]) => ({
  pillar: pillar as any,
  score: score as number,
  weight: pillarWeights[pillar]
}));
```

---

## 3. DATA CONSISTENCY ISSUES

### 3.1 CRITICAL: No Admin Route Protection
**Severity: CRITICAL**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/admin/dashboard/route.ts`
- `/home/user/Court-Case-Packet/src/app/api/admin/users/route.ts`
- `/home/user/Court-Case-Packet/src/middleware.ts` (empty directory!)

**Issue:**
Admin endpoints have NO authentication or authorization checks. Any authenticated user can access admin data:

```typescript
// /api/admin/dashboard - NO AUTH CHECK!
export async function GET() {
  try {
    const [
      totalUsers,
      totalAssessments,
      // Returns all data without checking if user is admin
    ] = await Promise.all([...]);
  }
}
```

**Vulnerability:** Any user can call `/api/admin/dashboard` and get sensitive statistics.

**Recommendation:**
Add auth middleware and role checks:
```typescript
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });
  
  if (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  // ... rest of code
}
```

---

### 3.2 HIGH: No User-Organization Relationship Validation
**Severity: HIGH**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/assessments/route.ts` (line 87)

**Issue:**
When creating an assessment, the code assumes `user.organizationId` is valid without checking:

```typescript
const user = await prisma.user.findUnique({
  where: { id: session.user.id },
  include: { organization: true }
});

const assessment = await prisma.assessment.create({
  data: {
    userId: session.user.id,
    organizationId: user?.organizationId,  // Could be null/invalid
  }
});
```

**Problem:**
- If user leaves organization but assessment reference persists, data is orphaned
- No constraint validation

**Recommendation:**
```typescript
if (user?.organizationId) {
  const org = await prisma.organization.findUnique({
    where: { id: user.organizationId }
  });
  
  if (!org) {
    // Organization deleted or inaccessible
    return NextResponse.json(
      { success: false, error: { code: 'ORG_NOT_FOUND' } },
      { status: 400 }
    );
  }
}
```

---

### 3.3 MEDIUM: Response Upsert Allows Duplicate Updates
**Severity: MEDIUM**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/responses/route.ts` (lines 33-56)

**Issue:**
Uses upsert for responses, allowing silent overwrites:

```typescript
responses.map(r =>
  prisma.assessmentResponse.upsert({
    where: {
      assessmentId_questionId: {
        assessmentId,
        questionId: r.questionId
      }
    },
    create: { ... },
    update: { ... }
  })
)
```

**Problem:**
- If user submits conflicting answers, last one wins silently
- No audit trail of changes
- No validation of question ownership

**Recommendation:**
Add validation and audit logging:
```typescript
// Verify questions belong to the assessment
const responseQuestionIds = responses.map(r => r.questionId);
const validQuestions = await prisma.assessmentQuestion.findMany({
  where: { id: { in: responseQuestionIds } }
});

if (validQuestions.length !== responseQuestionIds.length) {
  return NextResponse.json(
    { success: false, error: { code: 'INVALID_QUESTIONS' } },
    { status: 400 }
  );
}

// Log before updating
const existingResponses = await prisma.assessmentResponse.findMany({
  where: {
    assessmentId,
    questionId: { in: responseQuestionIds }
  }
});

// Then upsert...
```

---

## 4. BILLING & SUBSCRIPTION ISSUES

### 4.1 CRITICAL: No Subscription on Signup (Duplicate Issue)
**Severity: CRITICAL**
Already covered in Section 1.1 - this blocks entire feature access.

---

### 4.2 HIGH: No Trial Period Support
**Severity: HIGH**
**Files:**
- Database schema and Stripe integration

**Issue:**
The subscription model has `TRIALING` status but no logic to:
- Create trial subscriptions on signup
- Downgrade from trial to free when expired
- Track trial expiry

**Recommendation:**
Add trial creation on signup:
```typescript
// In signup route, after user creation:
const freePlan = await prisma.plan.findUnique({
  where: { name: 'FREE' }
});

const trialDays = 14;
const trialEnd = new Date();
trialEnd.setDate(trialEnd.getDate() + trialDays);

await prisma.subscription.create({
  data: {
    userId: user.id,
    planId: freePlan.id,
    status: 'TRIALING',
    currentPeriodEnd: trialEnd
  }
});
```

---

### 4.3 HIGH: No Plan Downgrade Logic
**Severity: HIGH**
**Files:**
- Billing logic (webhook, checkout)

**Issue:**
When user cancels paid subscription, system marks as CANCELED but doesn't:
- Revert to FREE plan
- Disable premium features
- Notify user of downgrade

**Current Code (webhook/route.ts, lines 66-76):**
```typescript
case 'customer.subscription.deleted': {
  const subscription = event.data.object as Stripe.Subscription;
  await prisma.subscription.update({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      status: 'CANCELED',
      canceledAt: new Date()
    }
  });
  break;
}
```

**Recommendation:**
```typescript
case 'customer.subscription.deleted': {
  const subscription = event.data.object as Stripe.Subscription;
  
  // Find the subscription record
  const sub = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscription.id }
  });
  
  if (sub) {
    // Get free plan
    const freePlan = await prisma.plan.findUnique({
      where: { name: 'FREE' }
    });
    
    if (freePlan) {
      // Downgrade to free
      await prisma.subscription.update({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          status: 'CANCELED',
          canceledAt: new Date()
        }
      });
      
      // Create new free subscription
      await prisma.subscription.create({
        data: {
          userId: sub.userId,
          planId: freePlan.id,
          status: 'ACTIVE'
        }
      });
    }
  }
  break;
}
```

---

### 4.4 MEDIUM: Subscription Status Not Validated on Access
**Severity: MEDIUM**
**Files:**
- All assessment and PDF routes

**Issue:**
Routes check if user has a subscription but don't verify status (ACTIVE vs CANCELED, PAST_DUE, etc.):

```typescript
// From auth.ts
subscriptions: {
  where: { status: 'ACTIVE' },  // Only gets ACTIVE
  // ...
}
```

**Problem:**
- PAST_DUE users can still use features until billing resolves
- Better approach: check status explicitly in access control

**Recommendation:**
```typescript
const isSubscriptionValid = user?.subscriptions?.[0]?.status === 'ACTIVE' ||
                           (user?.subscriptions?.[0]?.status === 'TRIALING' && 
                            user?.subscriptions?.[0]?.currentPeriodEnd > new Date());
```

---

## 5. EDGE CASES & VALIDATION

### 5.1 MEDIUM: No Answer Type Validation
**Severity: MEDIUM**
**Files:**
- `/home/user/Court-Case-Packet/src/app/api/responses/route.ts`

**Issue:**
Responses don't validate answer type matches question:

```typescript
const response = {
  questionId: r.questionId,
  answerValue: r.answerValue,  // Submitted regardless of question type
  answerText: r.answerText
};
```

**Problem:**
- RATING questions should only accept 1-5
- BOOLEAN should only accept true/false
- MULTIPLE_CHOICE should validate against options

**Recommendation:**
```typescript
for (const response of responses) {
  const question = await prisma.assessmentQuestion.findUnique({
    where: { id: response.questionId }
  });
  
  if (!question) {
    return NextResponse.json({ error: 'Invalid question' }, { status: 400 });
  }
  
  // Validate by type
  switch (question.answerType) {
    case 'RATING':
      if (typeof response.answerValue !== 'number' || response.answerValue < 1 || response.answerValue > 5) {
        return NextResponse.json({ error: 'Invalid rating' }, { status: 400 });
      }
      break;
    case 'BOOLEAN':
      if (typeof response.answerValue !== 'number' || ![0, 1].includes(response.answerValue)) {
        return NextResponse.json({ error: 'Invalid boolean' }, { status: 400 });
      }
      break;
    // ... etc
  }
}
```

---

### 5.2 MEDIUM: No Timezone Handling for Daily Limits
**Severity: MEDIUM**
**Files:**
- PDF export limit logic (not implemented yet)

**Issue:**
If `pdfExportsPerDay` limit is enforced, it will use UTC midnight, not user's local timezone:

```typescript
const today = new Date();
today.setHours(0, 0, 0, 0);

const dailyExports = await prisma.pdfExport.count({
  where: {
    userId: session.user.id,
    generatedAt: { gte: today }
  }
});
```

**Recommendation:**
```typescript
// Consider user timezone (from profile or browser)
const userTimezone = user?.metadata?.timezone || 'UTC';
const today = new Date();
const formatter = new Intl.DateTimeFormat('en-US', { timeZone: userTimezone });
const dateParts = formatter.format(today);

// Or use a library like date-fns
import { startOfDay } from 'date-fns';
const today = startOfDay(new Date());
```

---

## 6. MISSING FEATURES

### 6.1 Assessment History & Comparison
- No way to track assessment changes over time
- No trend analysis

### 6.2 Benchmarking
- Database supports benchmarking in plan features
- No implementation of benchmark comparison
- `READINESS_CATEGORY_NAMES` constant but no benchmark data structure

### 6.3 Team Collaboration
- Plan limits specify `teamMembers` but no team model in schema
- No invite/access management

---

## SUMMARY TABLE

| Issue | Severity | Category | File(s) | Status |
|-------|----------|----------|---------|--------|
| No free plan on signup | CRITICAL | Billing | auth/signup/route.ts | NOT IMPLEMENTED |
| No PDF access control | CRITICAL | Billing | api/pdf/generate | NOT IMPLEMENTED |
| No plan limits enforcement | CRITICAL | Billing | api/assessments/route.ts | NOT IMPLEMENTED |
| No admin auth | CRITICAL | Security | api/admin/*.ts | NOT IMPLEMENTED |
| Pillar weight inconsistency | MEDIUM | Scoring | assessments/[id]/complete | INCONSISTENT |
| Risk hotspot incomplete | MEDIUM | Scoring | lib/scoring.ts | INCOMPLETE |
| Invalid score handling | MEDIUM | Scoring | lib/scoring.ts | UNSAFE |
| No trial period | HIGH | Billing | Schema | NOT IMPLEMENTED |
| No plan downgrade | HIGH | Billing | billing/webhook | NOT IMPLEMENTED |
| Incomplete assessment handling | MEDIUM | Assessment | assessments/[id]/complete | NOT VALIDATED |
| No answer validation | MEDIUM | Validation | api/responses | NOT VALIDATED |
| Duplicate assessment prevention | HIGH | Assessment | api/assessments | NOT IMPLEMENTED |

---

## RECOMMENDATIONS - IMPLEMENTATION ORDER

1. **IMMEDIATE (Block deployment):**
   - Add free plan assignment on signup
   - Add admin route authentication
   - Add PDF access control by plan

2. **HIGH PRIORITY (First sprint):**
   - Implement plan limit enforcement
   - Add trial period support
   - Add plan downgrade logic
   - Validate incomplete assessments

3. **MEDIUM PRIORITY (Second sprint):**
   - Fix scoring validation
   - Fix pillar weight calculation
   - Add answer type validation
   - Implement duplicate prevention

4. **NICE TO HAVE (Polish):**
   - Add timezone handling for daily limits
   - Add benchmarking comparison
   - Add team collaboration support
   - Add assessment history tracking

