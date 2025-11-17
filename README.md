# HAIEC AI Readiness Scorecard

A production-ready, executive-grade AI readiness assessment platform designed to help organizations evaluate their AI transformation maturity.

## Overview

The HAIEC AI Readiness Scorecard serves as:
- HAIEC's primary top-of-funnel executive tool
- A trust builder for CIO/CTO/IT-leadership audiences
- A gateway into HAIEC compliance & governance services
- A modular foundation for future HAIEC microtools

## Features

### For Users
- **Comprehensive Assessment**: 18 questions across 6 key pillars
- **Executive Dashboard**: Visual insights with radar charts and scoring
- **Tiered PDF Reports**: Free, Pro, and CTO editions
- **Industry Benchmarking**: Compare against peers (Pro/CTO plans)
- **Trend Analysis**: Track progress over time (Pro/CTO plans)

### For Administrators
- **Question Management**: Add, edit, and configure assessment questions
- **User Analytics**: View aggregate insights and trends
- **Subscription Management**: Monitor billing and plans
- **Activity Logging**: Complete audit trail

## Technology Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **Database**: PostgreSQL via Prisma ORM
- **Authentication**: NextAuth.js
- **Payments**: Stripe
- **Email**: Resend
- **Deployment**: Vercel
- **PDF Generation**: @react-pdf/renderer

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Stripe account (for billing)
- Resend account (for emails)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/subodhkc/Ai-Ready.git
cd Ai-Ready
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual values.

4. Set up the database:
```bash
npx prisma migrate dev
npx prisma db seed
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
ai-ready/
├── prisma/              # Database schema and migrations
├── public/              # Static assets
├── src/
│   ├── app/            # Next.js app router pages
│   ├── components/     # React components
│   ├── lib/            # Utility functions and configs
│   ├── hooks/          # Custom React hooks
│   └── types/          # TypeScript type definitions
├── ARCHITECTURE.md     # Detailed architecture documentation
├── API_SPECIFICATION.md # Complete API documentation
└── README.md           # This file
```

## Assessment Pillars

1. **Strategy**: AI vision, leadership support, and use case prioritization
2. **Data**: Data quality, organization, privacy, and security
3. **Infrastructure**: Technical capabilities, tools, and scalability
4. **Governance**: Ethics, validation processes, and risk management
5. **Talent & Culture**: Skills, training, and innovation culture
6. **Use-Case Readiness**: Pilots, ROI measurement, and MLOps maturity

## Subscription Plans

| Feature | Free | Pro | CTO |
|---------|------|-----|-----|
| Assessments/month | 1 | Unlimited | Unlimited |
| PDF Type | 1-page summary | 5-page enhanced | Enterprise report |
| Benchmarking | - | ✓ | ✓ |
| Trend Analysis | - | ✓ | ✓ |
| Team Members | 1 | 5 | Unlimited |
| Custom Branding | - | - | ✓ |
| API Access | - | - | ✓ |
| Price | $0 | $49/mo | $99/mo |

## Database Schema

See [ARCHITECTURE.md](./ARCHITECTURE.md) for complete schema documentation.

Key tables:
- `users` - User accounts
- `organizations` - Company information
- `assessments` - Assessment instances
- `assessment_questions` - Question bank
- `assessment_responses` - User answers
- `assessment_scores` - Calculated scores and insights
- `plans` - Subscription plans
- `subscriptions` - User subscriptions

## API Endpoints

See [API_SPECIFICATION.md](./API_SPECIFICATION.md) for complete API documentation.

Core endpoints:
- `/api/auth/*` - Authentication
- `/api/assessments/*` - Assessment management
- `/api/questions` - Question retrieval
- `/api/responses` - Answer submission
- `/api/scoring/*` - Score calculation
- `/api/pdf/*` - PDF generation
- `/api/billing/*` - Stripe integration
- `/api/admin/*` - Admin operations

## Development

### Running Tests
```bash
npm run test
```

### Database Migrations
```bash
# Create migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

### Prisma Studio
```bash
npx prisma studio
```

## Deployment

### Vercel Deployment

1. Connect your GitHub repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy:
```bash
vercel --prod
```

### Domain Configuration

Set up DNS records for `aiready.haiec.com`:
- CNAME record pointing to Vercel
- Configure domain in Vercel dashboard

## Environment Variables

See `.env.example` for required environment variables.

Critical variables:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Authentication secret
- `STRIPE_SECRET_KEY` - Stripe API key
- `RESEND_API_KEY` - Email service API key

## Security

- All passwords hashed with bcrypt
- HTTPS enforced in production
- Rate limiting on API endpoints
- CSRF protection enabled
- Input validation with Zod
- SQL injection prevention via Prisma
- XSS protection with Next.js

## Compliance

- GDPR compliant
- Data export functionality
- Account deletion
- Privacy policy integration
- Audit logging
- WCAG 2.1 AA accessibility

## Support

For support inquiries:
- Email: support@haiec.com
- Documentation: [docs.haiec.com](https://docs.haiec.com)

## License

Proprietary - © 2024 HAIEC. All rights reserved.

## Roadmap

Future enhancements:
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] API for third-party integrations
- [ ] Mobile apps (iOS/Android)
- [ ] Integration with Policy Generator
- [ ] Integration with Risk Incidents Tracker
- [ ] Integration with Model Card Maker
