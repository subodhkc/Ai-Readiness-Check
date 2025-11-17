# Deployment Guide - HAIEC AI Readiness Scorecard

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **PostgreSQL Database**: Recommend Supabase, Neon, or Railway
3. **Stripe Account**: For payment processing
4. **Resend Account**: For email service
5. **Domain**: aiready.haiec.com configured

## Step-by-Step Deployment

### 1. Database Setup

**Option A: Supabase (Recommended)**
```bash
# Create project at supabase.com
# Get connection string from project settings
# Example: postgresql://user:pass@db.xxx.supabase.co:5432/postgres
```

**Option B: Neon**
```bash
# Create project at neon.tech
# Get connection string
```

**Option C: Railway**
```bash
# Create PostgreSQL database at railway.app
# Get connection string
```

### 2. Environment Variables

Create environment variables in Vercel dashboard or use Vercel CLI:

```bash
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="https://aiready.haiec.com"
NEXTAUTH_SECRET="generated-secret-key"  # Generate with: openssl rand -base64 32

# Stripe
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRO_PRICE_ID="price_..."
STRIPE_CTO_PRICE_ID="price_..."

# Email (Resend)
RESEND_API_KEY="re_..."
FROM_EMAIL="noreply@haiec.com"

# App URLs
NEXT_PUBLIC_APP_URL="https://aiready.haiec.com"
NEXT_PUBLIC_API_URL="https://aiready.haiec.com/api"

# Feature Flags
NEXT_PUBLIC_ENABLE_SIGNUP="true"
NEXT_PUBLIC_ENABLE_BILLING="true"
```

### 3. Deploy to Vercel

**Method 1: Vercel CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link project
vercel link

# Deploy
vercel --prod
```

**Method 2: GitHub Integration**
1. Push code to GitHub
2. Import project in Vercel dashboard
3. Configure environment variables
4. Deploy

### 4. Run Database Migrations

After first deployment:

```bash
# Using Vercel CLI
vercel env pull .env.local
npx prisma migrate deploy
npx prisma db seed

# Or manually via database client
psql $DATABASE_URL < prisma/migrations/xxx/migration.sql
```

### 5. Configure Custom Domain

In Vercel dashboard:
1. Go to Project Settings → Domains
2. Add domain: `aiready.haiec.com`
3. Add alias: `haiec.com/ready` (if applicable)

In DNS provider (Cloudflare/GoDaddy):
```
Type    Name      Value
CNAME   aiready   cname.vercel-dns.com
```

### 6. Set Up Stripe Webhooks

1. Go to Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://aiready.haiec.com/api/billing/webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy webhook secret to `STRIPE_WEBHOOK_SECRET` env var

### 7. Create Stripe Products

In Stripe Dashboard:
1. Products → Add Product
2. Create three products:
   - **Free** ($0/month)
   - **Professional** ($49/month)
   - **CTO Edition** ($99/month)
3. Copy Price IDs to environment variables

### 8. Configure Email Domain

In Resend:
1. Add domain: `haiec.com`
2. Add DNS records:
   ```
   Type    Name            Value
   TXT     resend._domainkey   [provided by Resend]
   ```
3. Verify domain

### 9. Post-Deployment Verification

**Checklist:**
- [ ] Homepage loads correctly
- [ ] Dark mode toggle works
- [ ] Sign up flow completes
- [ ] Email verification works
- [ ] Sign in works
- [ ] Assessment can be created
- [ ] Questions load
- [ ] Responses save
- [ ] Scoring calculates
- [ ] Results page displays
- [ ] PDF generation works
- [ ] Stripe checkout works
- [ ] Webhook events process
- [ ] Admin panel accessible (admin users only)

### 10. Monitoring & Analytics

**Vercel Analytics:**
```bash
# Already included in Next.js
# View in Vercel dashboard
```

**Sentry (Optional):**
```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

Add to environment:
```env
SENTRY_DSN="https://..."
```

### 11. SSL/HTTPS

- Automatic via Vercel
- Certificate auto-renews
- Enforced by default

### 12. Backups

**Database Backups:**
- Supabase: Automatic daily backups
- Neon: Point-in-time recovery
- Manual: `pg_dump $DATABASE_URL > backup.sql`

## Troubleshooting

### Build Fails

```bash
# Check build logs in Vercel
# Common issues:
- Missing environment variables
- Prisma client not generated
- TypeScript errors

# Fix:
vercel env pull
npm install
npx prisma generate
npm run build
```

### Database Connection Errors

```bash
# Verify DATABASE_URL
# Check IP allowlist in database provider
# Ensure connection pooling enabled
```

### Stripe Webhook Fails

```bash
# Test webhook locally:
stripe listen --forward-to localhost:3000/api/billing/webhook

# Verify webhook secret matches
# Check event selection in Stripe dashboard
```

## Performance Optimization

### 1. Edge Functions
```typescript
// Use for auth middleware
export const config = {
  runtime: 'edge',
}
```

### 2. ISR (Incremental Static Regeneration)
```typescript
export const revalidate = 3600; // 1 hour
```

### 3. Image Optimization
```typescript
// Use Next.js Image component
import Image from 'next/image';
```

### 4. Database Indexes
```sql
-- Already included in schema
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_assessments_user ON assessments(user_id);
```

## Scaling Considerations

### For High Traffic:
1. **Database**: Upgrade to connection pooling (PgBouncer)
2. **Caching**: Add Redis for rate limiting
3. **CDN**: Leverage Vercel Edge Network
4. **Images**: Use external CDN (Cloudinary/ImageKit)

### For Enterprise:
1. **Custom Domain**: Enterprise Vercel plan
2. **SLA**: 99.99% uptime guarantee
3. **Support**: Dedicated Vercel support
4. **Compliance**: SOC 2, HIPAA (if needed)

## Cost Estimates

### Low Traffic (< 10k users/month):
- Vercel Pro: $20/mo
- Database: $25/mo
- Email: $10/mo
- **Total: ~$55/mo**

### Medium Traffic (10k-100k users/month):
- Vercel Pro: $20/mo
- Database: $50-100/mo
- Email: $20-50/mo
- **Total: ~$90-170/mo**

### High Traffic (> 100k users/month):
- Vercel Enterprise: Custom
- Database: $200+/mo
- Email: $100+/mo
- **Total: Custom pricing**

## Security Checklist

- [x] HTTPS enforced
- [x] Security headers configured
- [x] CSRF protection enabled
- [x] SQL injection prevention (Prisma)
- [x] XSS prevention (Next.js)
- [x] Rate limiting implemented
- [x] Input validation (Zod)
- [x] Password hashing (bcrypt)
- [x] Environment variables secured
- [ ] Regular dependency updates
- [ ] Security audit (quarterly)

## Maintenance

### Weekly:
- Check error logs (Sentry)
- Review analytics
- Monitor uptime

### Monthly:
- Update dependencies
- Review user feedback
- Analyze conversion funnel

### Quarterly:
- Security audit
- Performance review
- Database optimization

## Support

For deployment issues:
- Vercel: [vercel.com/support](https://vercel.com/support)
- Stripe: [stripe.com/support](https://stripe.com/support)
- Database provider support

Internal:
- Email: support@haiec.com
- Documentation: docs.haiec.com
