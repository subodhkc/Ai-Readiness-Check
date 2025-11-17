import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | HAIEC AI Readiness Scorecard',
  description: 'Privacy policy and GDPR compliance information for HAIEC AI Readiness Scorecard',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="text-2xl font-bold">
            HAIEC AI Readiness
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>

        <div className="prose prose-lg max-w-none space-y-8">
          <section>
            <p className="text-muted-foreground">
              <strong>Effective Date:</strong> November 17, 2024
              <br />
              <strong>Last Updated:</strong> November 17, 2024
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
            <p>
              HAIEC (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is committed to protecting your privacy. This Privacy
              Policy explains how we collect, use, disclose, and safeguard your information when you
              use the HAIEC AI Readiness Scorecard platform (the &quot;Service&quot;).
            </p>
            <p className="mt-4">
              This policy complies with the General Data Protection Regulation (GDPR) and other
              applicable data protection laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>

            <h3 className="text-xl font-semibold mt-6 mb-3">2.1 Information You Provide</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Account Information:</strong> Email address, name, job title, organization name
              </li>
              <li>
                <strong>Profile Data:</strong> Industry, company size, country
              </li>
              <li>
                <strong>Assessment Data:</strong> Responses to AI readiness questions
              </li>
              <li>
                <strong>Payment Information:</strong> Processed securely through Stripe (we do not
                store credit card details)
              </li>
            </ul>

            <h3 className="text-xl font-semibold mt-6 mb-3">2.2 Information Automatically Collected</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Usage Data:</strong> Pages visited, features used, time spent on platform
              </li>
              <li>
                <strong>Device Information:</strong> IP address, browser type, device type
              </li>
              <li>
                <strong>Cookies:</strong> See our <Link href="/cookies" className="text-primary underline">Cookie Policy</Link> for details
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. How We Use Your Information</h2>
            <p>We use your information for the following purposes:</p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>
                <strong>Provide the Service:</strong> Process assessments, generate reports, manage
                your account
              </li>
              <li>
                <strong>Improve the Service:</strong> Analyze usage patterns, develop new features
              </li>
              <li>
                <strong>Communication:</strong> Send service updates, respond to inquiries
              </li>
              <li>
                <strong>Security:</strong> Detect and prevent fraud, maintain platform security
              </li>
              <li>
                <strong>Legal Compliance:</strong> Comply with legal obligations
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Legal Basis for Processing (GDPR)</h2>
            <p>We process your personal data based on:</p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>
                <strong>Consent:</strong> You have given explicit consent for specific processing
                activities
              </li>
              <li>
                <strong>Contract:</strong> Processing is necessary to provide the Service you requested
              </li>
              <li>
                <strong>Legitimate Interests:</strong> We have legitimate business interests (e.g.,
                fraud prevention, service improvement)
              </li>
              <li>
                <strong>Legal Obligation:</strong> Processing is required by law
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Data Retention</h2>
            <p>We retain your personal data for as long as necessary to:</p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>Provide the Service to you</li>
              <li>Comply with legal, tax, or accounting requirements</li>
              <li>Resolve disputes and enforce our agreements</li>
            </ul>
            <p className="mt-4">
              <strong>Retention Periods:</strong>
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>Active accounts: Data retained while account is active</li>
              <li>Inactive accounts: Data deleted after 2 years of inactivity</li>
              <li>Deleted accounts: Data permanently deleted within 30 days</li>
              <li>Assessment data: Retained for 3 years or until account deletion</li>
              <li>Logs and analytics: Retained for 1 year</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Your GDPR Rights</h2>
            <p>Under GDPR, you have the following rights:</p>

            <div className="space-y-4 mt-4">
              <div>
                <h3 className="text-lg font-semibold">Right to Access</h3>
                <p>Request a copy of your personal data.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  ✓ <strong>How to exercise:</strong> Use the &quot;Export Data&quot; button in your Account
                  Settings or contact support@haiec.com
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold">Right to Rectification</h3>
                <p>Correct inaccurate or incomplete data.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  ✓ <strong>How to exercise:</strong> Update your information in Account Settings
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold">Right to Erasure (&quot;Right to be Forgotten&quot;)</h3>
                <p>Request deletion of your personal data.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  ✓ <strong>How to exercise:</strong> Use the &quot;Delete Account&quot; button in Account
                  Settings
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold">Right to Data Portability</h3>
                <p>Receive your data in a structured, machine-readable format.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  ✓ <strong>How to exercise:</strong> Export data as JSON from Account Settings
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold">Right to Object</h3>
                <p>Object to certain types of processing (e.g., direct marketing).</p>
                <p className="text-sm text-muted-foreground mt-1">
                  ✓ <strong>How to exercise:</strong> Contact support@haiec.com
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold">Right to Restrict Processing</h3>
                <p>Request limitation of processing in certain circumstances.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  ✓ <strong>How to exercise:</strong> Contact support@haiec.com
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold">Right to Withdraw Consent</h3>
                <p>Withdraw consent at any time (does not affect previous processing).</p>
                <p className="text-sm text-muted-foreground mt-1">
                  ✓ <strong>How to exercise:</strong> Adjust settings or contact support@haiec.com
                </p>
              </div>
            </div>

            <p className="mt-6 p-4 bg-muted rounded-lg">
              <strong>Response Time:</strong> We will respond to your requests within 30 days. If we
              need additional time, we will inform you.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Data Sharing and Third Parties</h2>
            <p>We share your information with:</p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>
                <strong>Service Providers:</strong> Stripe (payments), Resend (email), Vercel
                (hosting)
              </li>
              <li>
                <strong>Analytics:</strong> Vercel Analytics (anonymized usage data)
              </li>
              <li>
                <strong>Legal Requirements:</strong> When required by law or to protect our rights
              </li>
            </ul>
            <p className="mt-4">
              We do <strong>not</strong> sell your personal data to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. International Data Transfers</h2>
            <p>
              Your data may be transferred to and processed in countries outside your country of
              residence. We ensure appropriate safeguards are in place, including:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>Standard Contractual Clauses (SCCs) approved by the European Commission</li>
              <li>Adequacy decisions by the European Commission</li>
              <li>Privacy Shield Framework (where applicable)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Security</h2>
            <p>We implement industry-standard security measures to protect your data:</p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>Encryption in transit (TLS/SSL) and at rest</li>
              <li>Password hashing with bcrypt</li>
              <li>Rate limiting to prevent abuse</li>
              <li>Regular security audits and updates</li>
              <li>Access controls and authentication</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Children&apos;s Privacy</h2>
            <p>
              The Service is not intended for individuals under 16 years of age. We do not knowingly
              collect personal information from children. If you believe we have collected data from
              a child, please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Cookie Policy</h2>
            <p>
              We use cookies and similar technologies. For detailed information about the cookies we
              use and how to manage them, please see our{' '}
              <Link href="/cookies" className="text-primary underline">
                Cookie Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of significant
              changes by:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>Email notification to your registered email address</li>
              <li>Prominent notice on the platform</li>
              <li>Updating the &quot;Last Updated&quot; date at the top of this policy</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">13. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy or wish to exercise your rights,
              contact us:
            </p>
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p>
                <strong>Email:</strong> privacy@haiec.com
                <br />
                <strong>Support:</strong> support@haiec.com
                <br />
                <strong>Data Protection Officer:</strong> dpo@haiec.com
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">14. Supervisory Authority</h2>
            <p>
              If you are located in the European Economic Area (EEA), you have the right to lodge a
              complaint with your local data protection authority if you believe we have not complied
              with applicable data protection laws.
            </p>
          </section>

          <section className="mt-12 pt-8 border-t">
            <div className="flex gap-4">
              <Link
                href="/cookies"
                className="text-primary underline hover:text-primary/80"
              >
                Cookie Policy
              </Link>
              <Link
                href="/terms"
                className="text-primary underline hover:text-primary/80"
              >
                Terms of Service
              </Link>
              <Link href="/" className="text-primary underline hover:text-primary/80">
                Back to Home
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
