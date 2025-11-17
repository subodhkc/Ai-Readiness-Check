'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Plan {
  name: string;
  displayName: string;
  priceMonthly: number;
  features: Record<string, any>;
  limits: Record<string, number>;
}

interface Subscription {
  plan: Plan;
  status: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

interface Usage {
  assessmentsThisMonth: number;
  pdfsToday: number;
  assessmentsLimit: number;
  pdfsLimit: number;
}

/**
 * Subscription Management Page
 *
 * Allows users to:
 * - View current subscription plan
 * - See usage statistics
 * - Upgrade or downgrade plans
 * - Access Stripe customer portal
 * - Cancel subscription
 */
export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchSubscriptionData();
  }, []);

  const fetchSubscriptionData = async () => {
    try {
      // Fetch subscription
      const subResponse = await fetch('/api/billing/subscription');
      if (subResponse.ok) {
        const subData = await subResponse.json();
        setSubscription(subData);
      }

      // Fetch usage
      const usageResponse = await fetch('/api/billing/usage');
      if (usageResponse.ok) {
        const usageData = await usageResponse.json();
        setUsage(usageData);
      }
    } catch (error) {
      console.error('Failed to fetch subscription data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = async (planName: string) => {
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/billing/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planName, billingCycle: 'monthly' }),
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const data = await response.json();
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to initiate upgrade' });
      setIsLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/billing/create-portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to create portal session');
      }

      const data = await response.json();
      // Redirect to Stripe Customer Portal
      window.location.href = data.url;
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to access customer portal' });
      setIsLoading(false);
    }
  };

  const getUsagePercentage = (used: number, limit: number): number => {
    if (limit === -1) return 0; // Unlimited
    return Math.round((used / limit) * 100);
  };

  const getUsageColor = (percentage: number): string => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading subscription details...</p>
        </div>
      </div>
    );
  }

  const currentPlan = subscription?.plan.name || 'free';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold">
            HAIEC AI Readiness
          </Link>
          <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-3xl font-bold mb-8">Subscription Management</h1>

        {/* Message */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Current Plan */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 border rounded-lg bg-card">
              <h2 className="text-2xl font-semibold mb-4">Current Plan</h2>
              {subscription ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-3xl font-bold">
                        {subscription.plan.displayName}
                      </h3>
                      <p className="text-muted-foreground">
                        ${subscription.plan.priceMonthly}/month
                      </p>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        subscription.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {subscription.status.toUpperCase()}
                    </div>
                  </div>

                  {subscription.cancelAtPeriodEnd ? (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                      <p className="text-sm text-yellow-800">
                        Your subscription will be cancelled on{' '}
                        {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground mb-4">
                      Next billing date:{' '}
                      {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                    </p>
                  )}

                  <button
                    onClick={handleManageSubscription}
                    className="w-full px-6 py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:text-primary-foreground"
                  >
                    Manage Subscription in Stripe
                  </button>
                </div>
              ) : (
                <div>
                  <h3 className="text-2xl font-bold mb-2">Free Plan</h3>
                  <p className="text-muted-foreground mb-4">
                    You&apos;re currently on the free plan. Upgrade to unlock more features!
                  </p>
                </div>
              )}
            </div>

            {/* Usage Statistics */}
            {usage && (
              <div className="p-6 border rounded-lg bg-card">
                <h2 className="text-2xl font-semibold mb-4">Usage This Period</h2>

                <div className="space-y-6">
                  {/* Assessments */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">Assessments</span>
                      <span className="text-muted-foreground">
                        {usage.assessmentsThisMonth} /{' '}
                        {usage.assessmentsLimit === -1 ? '∞' : usage.assessmentsLimit}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getUsageColor(
                          getUsagePercentage(usage.assessmentsThisMonth, usage.assessmentsLimit)
                        )}`}
                        style={{
                          width: `${Math.min(
                            getUsagePercentage(usage.assessmentsThisMonth, usage.assessmentsLimit),
                            100
                          )}%`,
                        }}
                      ></div>
                    </div>
                    {usage.assessmentsLimit !== -1 &&
                      usage.assessmentsThisMonth >= usage.assessmentsLimit && (
                        <p className="text-xs text-destructive mt-1">
                          You&apos;ve reached your monthly limit. Upgrade to continue.
                        </p>
                      )}
                  </div>

                  {/* PDFs */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">PDF Exports (Today)</span>
                      <span className="text-muted-foreground">
                        {usage.pdfsToday} / {usage.pdfsLimit === -1 ? '∞' : usage.pdfsLimit}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getUsageColor(
                          getUsagePercentage(usage.pdfsToday, usage.pdfsLimit)
                        )}`}
                        style={{
                          width: `${Math.min(
                            getUsagePercentage(usage.pdfsToday, usage.pdfsLimit),
                            100
                          )}%`,
                        }}
                      ></div>
                    </div>
                    {usage.pdfsLimit !== -1 && usage.pdfsToday >= usage.pdfsLimit && (
                      <p className="text-xs text-destructive mt-1">
                        You&apos;ve reached your daily PDF limit. Resets at midnight.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Available Plans */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold">Available Plans</h2>

            {/* Free Plan */}
            <div className={`p-6 border rounded-lg ${currentPlan === 'free' ? 'border-primary border-2' : ''}`}>
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <p className="text-3xl font-bold mb-4">$0<span className="text-lg text-muted-foreground">/mo</span></p>
              <ul className="space-y-2 mb-6 text-sm">
                <li>✓ 1 assessment/month</li>
                <li>✓ 1-page PDF summary</li>
                <li>✓ Basic insights</li>
              </ul>
              {currentPlan === 'free' && (
                <div className="px-4 py-2 bg-primary/10 text-primary rounded-lg text-center font-semibold">
                  Current Plan
                </div>
              )}
            </div>

            {/* Pro Plan */}
            <div className={`p-6 border rounded-lg ${currentPlan === 'pro' ? 'border-primary border-2' : ''}`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold">Pro</h3>
                {currentPlan === 'free' && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                    POPULAR
                  </span>
                )}
              </div>
              <p className="text-3xl font-bold mb-4">$99<span className="text-lg text-muted-foreground">/mo</span></p>
              <ul className="space-y-2 mb-6 text-sm">
                <li>✓ Unlimited assessments</li>
                <li>✓ 5-page enhanced PDF</li>
                <li>✓ Industry benchmarking</li>
                <li>✓ Trend analysis</li>
                <li>✓ Up to 5 team members</li>
              </ul>
              {currentPlan === 'pro' ? (
                <div className="px-4 py-2 bg-primary/10 text-primary rounded-lg text-center font-semibold">
                  Current Plan
                </div>
              ) : currentPlan === 'free' ? (
                <button
                  onClick={() => handleUpgrade('pro')}
                  className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                >
                  Upgrade to Pro
                </button>
              ) : (
                <button
                  onClick={handleManageSubscription}
                  className="w-full px-4 py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:text-primary-foreground"
                >
                  Downgrade to Pro
                </button>
              )}
            </div>

            {/* CTO Plan */}
            <div className={`p-6 border rounded-lg ${currentPlan === 'cto' ? 'border-primary border-2' : ''}`}>
              <h3 className="text-xl font-bold mb-2">CTO</h3>
              <p className="text-3xl font-bold mb-4">$299<span className="text-lg text-muted-foreground">/mo</span></p>
              <ul className="space-y-2 mb-6 text-sm">
                <li>✓ Everything in Pro</li>
                <li>✓ Enterprise PDF reports</li>
                <li>✓ Custom branding</li>
                <li>✓ Unlimited team members</li>
                <li>✓ API access</li>
                <li>✓ Priority support</li>
              </ul>
              {currentPlan === 'cto' ? (
                <div className="px-4 py-2 bg-primary/10 text-primary rounded-lg text-center font-semibold">
                  Current Plan
                </div>
              ) : (
                <button
                  onClick={() => handleUpgrade('cto')}
                  className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                >
                  Upgrade to CTO
                </button>
              )}
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-12 p-6 border rounded-lg bg-muted">
          <h2 className="text-xl font-semibold mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4 text-sm">
            <div>
              <p className="font-semibold mb-1">Can I change my plan at any time?</p>
              <p className="text-muted-foreground">
                Yes! You can upgrade or downgrade at any time. Changes take effect immediately, and
                we&apos;ll prorate any charges.
              </p>
            </div>
            <div>
              <p className="font-semibold mb-1">What happens if I cancel?</p>
              <p className="text-muted-foreground">
                You&apos;ll continue to have access until the end of your billing period. After that,
                you&apos;ll be moved to the Free plan.
              </p>
            </div>
            <div>
              <p className="font-semibold mb-1">Do you offer refunds?</p>
              <p className="text-muted-foreground">
                We offer a 14-day money-back guarantee for first-time subscriptions. Contact{' '}
                <a href="mailto:billing@haiec.com" className="text-primary underline">
                  billing@haiec.com
                </a>{' '}
                for refund requests.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
