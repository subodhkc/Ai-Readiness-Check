import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold">HAIEC AI Readiness</div>
          <nav className="space-x-4">
            <Link href="/signin" className="text-sm hover:underline">
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-5xl font-bold mb-6">
            Assess Your Organization's AI Readiness
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Executive-grade AI readiness assessment platform designed to help organizations
            evaluate their AI transformation maturity across 6 key pillars.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-md text-lg font-semibold hover:bg-primary/90"
          >
            Start Your Assessment
          </Link>
        </section>

        {/* Features Section */}
        <section className="bg-muted py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">
              Assessment Pillars
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: 'Strategy & Vision',
                  description: 'AI strategy, leadership support, and use case prioritization',
                },
                {
                  title: 'Data Foundation',
                  description: 'Data quality, organization, privacy, and security',
                },
                {
                  title: 'Infrastructure',
                  description: 'Technical capabilities, tools, and scalability',
                },
                {
                  title: 'Governance & Ethics',
                  description: 'Ethics, validation processes, and risk management',
                },
                {
                  title: 'Talent & Culture',
                  description: 'Skills, training, and innovation culture',
                },
                {
                  title: 'Use Case Readiness',
                  description: 'Pilots, ROI measurement, and MLOps maturity',
                },
              ].map((pillar) => (
                <div key={pillar.title} className="bg-background p-6 rounded-lg shadow">
                  <h3 className="text-xl font-semibold mb-2">{pillar.title}</h3>
                  <p className="text-muted-foreground">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="container mx-auto px-4 py-20">
          <h2 className="text-3xl font-bold text-center mb-12">
            Subscription Plans
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'Free',
                price: '$0',
                features: [
                  '1 assessment per month',
                  '1-page summary PDF',
                  'Basic insights',
                ],
              },
              {
                name: 'Pro',
                price: '$99',
                features: [
                  'Unlimited assessments',
                  '5-page enhanced PDF',
                  'Industry benchmarking',
                  'Trend analysis',
                  'Up to 5 team members',
                ],
                popular: true,
              },
              {
                name: 'CTO',
                price: '$299',
                features: [
                  'Everything in Pro',
                  'Enterprise PDF reports',
                  'Custom branding',
                  'Unlimited team members',
                  'API access',
                ],
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`border rounded-lg p-6 ${
                  plan.popular ? 'border-primary shadow-lg' : ''
                }`}
              >
                {plan.popular && (
                  <div className="text-primary font-semibold mb-2">Most Popular</div>
                )}
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="text-4xl font-bold mb-6">{plan.price}<span className="text-lg text-muted-foreground">/mo</span></div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start">
                      <span className="mr-2">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className="block w-full text-center bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90"
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 HAIEC. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <Link href="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
