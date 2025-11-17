# HAIEC AI Readiness Scorecard - Architecture

## System Overview

The HAIEC AI Readiness Scorecard is a production-ready, enterprise-grade web application designed to assess organizational AI readiness and serve as HAIEC's primary top-of-funnel executive tool.

## Technology Stack

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Charts**: Recharts
- **PDF Generation**: @react-pdf/renderer
- **State Management**: React Query + Context API
- **Forms**: React Hook Form + Zod validation
- **Theme**: Dark mode default with toggle (nature-inspired palette)

### Backend
- **Runtime**: Next.js API Routes (serverless functions)
- **Alternative**: Modal Labs for compute-intensive tasks
- **Database**: Supabase (PostgreSQL)
- **ORM**: Prisma
- **Authentication**: NextAuth.js
- **File Storage**: Supabase Storage
- **Email**: Resend or SendGrid

### Payment & Billing
- **Provider**: Stripe
- **Products**: Free, Pro ($49/mo), CTO ($99/mo)
- **Webhooks**: Stripe webhook handlers

### Deployment
- **Platform**: Vercel
- **Domain**: aiready.haiec.com (also accessible at haiec.com/ready)
- **DNS**: Cloudflare/GoDaddy
- **CI/CD**: Vercel Git integration
- **Monitoring**: Vercel Analytics + Sentry

### Security
- **SSL/TLS**: Automatic via Vercel
- **Rate Limiting**: Upstash Redis
- **Input Validation**: Zod schemas
- **CSRF Protection**: Built-in Next.js
- **Secure Headers**: next.config.js security headers
- **Environment Variables**: Vercel Environment Variables

## Database Schema

### Tables

#### 1. users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  job_title VARCHAR(150),
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'super_admin')),
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_organization ON users(organization_id);
```

#### 2. organizations
```sql
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  industry VARCHAR(100),
  company_size VARCHAR(50) CHECK (company_size IN ('1-50', '51-200', '201-1000', '1001-5000', '5000+')),
  country VARCHAR(100),
  website VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

CREATE INDEX idx_organizations_name ON organizations(name);
```

#### 3. assessments
```sql
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  title VARCHAR(255) DEFAULT 'AI Readiness Assessment',
  status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'archived')),
  impact_profile VARCHAR(30) DEFAULT 'balanced' CHECK (impact_profile IN ('security_heavy', 'innovation_heavy', 'balanced')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

CREATE INDEX idx_assessments_user ON assessments(user_id);
CREATE INDEX idx_assessments_organization ON assessments(organization_id);
CREATE INDEX idx_assessments_status ON assessments(status);
```

#### 4. assessment_questions
```sql
CREATE TABLE assessment_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pillar VARCHAR(50) NOT NULL CHECK (pillar IN ('strategy', 'data', 'infrastructure', 'governance', 'talent_culture', 'use_case_readiness')),
  question_text TEXT NOT NULL,
  question_order INTEGER NOT NULL,
  weight DECIMAL(3,2) DEFAULT 1.00,
  answer_type VARCHAR(20) DEFAULT 'rating' CHECK (answer_type IN ('rating', 'multiple_choice', 'boolean')),
  answer_options JSONB,
  help_text TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_questions_pillar ON assessment_questions(pillar);
CREATE INDEX idx_questions_active ON assessment_questions(is_active);
CREATE UNIQUE INDEX idx_questions_order ON assessment_questions(question_order) WHERE is_active = TRUE;
```

#### 5. assessment_responses
```sql
CREATE TABLE assessment_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  answer_value INTEGER,
  answer_text TEXT,
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(assessment_id, question_id)
);

CREATE INDEX idx_responses_assessment ON assessment_responses(assessment_id);
CREATE INDEX idx_responses_question ON assessment_responses(question_id);
```

#### 6. assessment_scores
```sql
CREATE TABLE assessment_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID UNIQUE NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  overall_score DECIMAL(5,2) NOT NULL,
  readiness_category VARCHAR(20) CHECK (readiness_category IN ('starter', 'ready', 'advanced', 'leader')),
  pillar_scores JSONB NOT NULL,
  risk_hotspots JSONB,
  executive_takeaways JSONB,
  recommended_actions JSONB,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_scores_assessment ON assessment_scores(assessment_id);
CREATE INDEX idx_scores_category ON assessment_scores(readiness_category);
```

#### 7. plans
```sql
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) UNIQUE NOT NULL CHECK (name IN ('free', 'pro', 'cto')),
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
  stripe_price_id VARCHAR(255),
  features JSONB NOT NULL,
  limits JSONB NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 8. subscriptions
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES plans(id),
  stripe_customer_id VARCHAR(255),
  stripe_subscription_id VARCHAR(255) UNIQUE,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'trialing', 'incomplete')),
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  canceled_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_customer ON subscriptions(stripe_customer_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
```

#### 9. admin_activity_logs
```sql
CREATE TABLE admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID NOT NULL REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50),
  resource_id UUID,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_admin ON admin_activity_logs(admin_user_id);
CREATE INDEX idx_activity_logs_action ON admin_activity_logs(action);
CREATE INDEX idx_activity_logs_created ON admin_activity_logs(created_at);
```

#### 10. pdf_exports
```sql
CREATE TABLE pdf_exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pdf_type VARCHAR(20) CHECK (pdf_type IN ('free', 'pro', 'cto')),
  file_url TEXT,
  file_size INTEGER,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_pdf_exports_assessment ON pdf_exports(assessment_id);
CREATE INDEX idx_pdf_exports_user ON pdf_exports(user_id);
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/signout` - User logout
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset
- `GET /api/auth/session` - Get current session

### Assessments
- `GET /api/assessments` - List user assessments
- `POST /api/assessments` - Create new assessment
- `GET /api/assessments/:id` - Get assessment details
- `PUT /api/assessments/:id` - Update assessment
- `DELETE /api/assessments/:id` - Delete assessment
- `POST /api/assessments/:id/complete` - Mark assessment complete

### Questions
- `GET /api/questions` - Get all active questions
- `GET /api/questions/:id` - Get question details

### Responses
- `POST /api/responses` - Submit/update responses
- `GET /api/responses/:assessmentId` - Get responses for assessment

### Scoring
- `POST /api/scoring/calculate` - Calculate assessment score
- `GET /api/scoring/:assessmentId` - Get score details

### PDF Generation
- `POST /api/pdf/generate` - Generate PDF report
- `GET /api/pdf/:id/download` - Download PDF

### Billing
- `GET /api/billing/plans` - Get available plans
- `POST /api/billing/create-checkout` - Create Stripe checkout session
- `POST /api/billing/create-portal` - Create customer portal session
- `POST /api/billing/webhook` - Stripe webhook handler
- `GET /api/billing/subscription` - Get user subscription

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/questions` - Manage questions
- `POST /api/admin/questions` - Create question
- `PUT /api/admin/questions/:id` - Update question
- `DELETE /api/admin/questions/:id` - Delete question
- `GET /api/admin/analytics` - Get aggregate insights
- `POST /api/admin/export` - Export data

### Benchmarking
- `GET /api/benchmarks/industry` - Get industry benchmarks
- `GET /api/benchmarks/compare` - Compare assessment to benchmarks

## Project Structure

```
ai-ready/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
│   ├── images/
│   ├── fonts/
│   └── icons/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── signin/
│   │   │   ├── signup/
│   │   │   └── verify/
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   ├── assessments/
│   │   │   └── settings/
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   ├── assessment/
│   │   │   ├── new/
│   │   │   └── [id]/
│   │   ├── results/
│   │   │   └── [id]/
│   │   ├── pricing/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   ├── assessment/
│   │   ├── charts/
│   │   ├── pdf/
│   │   ├── admin/
│   │   └── shared/
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── stripe.ts
│   │   ├── scoring.ts
│   │   ├── pdf-generator.ts
│   │   ├── email.ts
│   │   └── utils.ts
│   ├── hooks/
│   ├── types/
│   └── config/
├── .env.example
├── .env.local
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── vercel.json
```

## Extensibility Foundation

The architecture is designed to support future HAIEC microtools:

### Future Tools
1. **Policy Generator** (`/policy`, `policy.haiec.com`)
2. **Risk Incidents Tracker** (`/incidents`, `incidents.haiec.com`)
3. **Model Card Maker** (`/modelcard`, `modelcard.haiec.com`)

### Shared Infrastructure
- Unified authentication system
- Shared component library
- Common HAIEC theme
- Centralized user management
- Cross-tool analytics
- Unified billing system

### Monorepo Strategy (Future)
```
haiec-tools/
├── packages/
│   ├── ui/              # Shared UI components
│   ├── auth/            # Shared auth utilities
│   ├── database/        # Shared database schemas
│   └── config/          # Shared configurations
├── apps/
│   ├── ai-ready/
│   ├── policy-gen/
│   ├── risk-tracker/
│   └── model-cards/
└── shared/
```

## Security Architecture

### Authentication Flow
1. User registers with email/password
2. Email verification required
3. JWT tokens stored in httpOnly cookies
4. Refresh token rotation
5. Session management via NextAuth

### Authorization Layers
- Route-level protection (middleware)
- API endpoint guards
- Database row-level security (RLS)
- Feature flags per plan

### Data Protection
- All PII encrypted at rest
- Sensitive fields use Supabase encryption
- No plaintext passwords
- Secure session management
- GDPR-compliant data handling

### Rate Limiting
- API: 100 requests/minute per IP
- Assessment creation: 5/hour per user (free), unlimited (pro)
- PDF generation: 3/day (free), 50/day (pro), unlimited (cto)

## Performance Optimization

### Frontend
- Server-side rendering (SSR) for landing pages
- Static generation for marketing content
- Dynamic imports for heavy components
- Image optimization via Next.js Image
- Code splitting by route
- CDN caching via Vercel Edge Network

### Backend
- Database connection pooling
- Query optimization with indexes
- Cached computations (Redis)
- Background jobs for PDF generation
- Incremental static regeneration (ISR)

### Monitoring
- Vercel Analytics for performance metrics
- Sentry for error tracking
- Custom logging for business metrics
- Uptime monitoring
- Database query performance tracking

## Compliance & Privacy

### Standards
- GDPR compliant
- SOC 2 Type II ready architecture
- WCAG 2.1 AA accessibility
- OWASP Top 10 protections

### Privacy Features
- Cookie consent management
- Data export functionality
- Account deletion
- Audit logs
- Privacy policy integration
- Terms of service

## Deployment Strategy

### Environments
- **Development**: Local development
- **Staging**: Vercel preview deployments
- **Production**: aiready.haiec.com

### CI/CD Pipeline
1. Git push to branch
2. Automatic Vercel preview deployment
3. Automated tests (unit + integration)
4. Manual QA on preview
5. Merge to main triggers production deployment
6. Automatic database migrations
7. Health checks post-deployment

### Rollback Strategy
- Instant rollback via Vercel dashboard
- Database migration rollback scripts
- Feature flags for gradual rollout

## Cost Optimization

### Estimated Monthly Costs (at scale)
- Vercel Pro: $20/month
- Supabase Pro: $25/month
- Stripe: 2.9% + $0.30 per transaction
- Domain: $12/year
- Email service: $10-50/month
- Monitoring: $0-29/month (Sentry)

**Total Base Cost**: ~$75-125/month
