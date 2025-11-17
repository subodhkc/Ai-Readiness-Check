import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cookie Policy | HAIEC AI Readiness Scorecard',
  description: 'Cookie policy and usage information for HAIEC AI Readiness Scorecard',
};

export default function CookiePolicyPage() {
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
        <h1 className="text-4xl font-bold mb-8">Cookie Policy</h1>

        <div className="prose prose-lg max-w-none space-y-8">
          <section>
            <p className="text-muted-foreground">
              <strong>Effective Date:</strong> November 17, 2024
              <br />
              <strong>Last Updated:</strong> November 17, 2024
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">1. What Are Cookies?</h2>
            <p>
              Cookies are small text files that are placed on your device when you visit a website.
              They are widely used to make websites work more efficiently and provide information to
              website owners.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. How We Use Cookies</h2>
            <p>
              HAIEC AI Readiness Scorecard uses cookies and similar technologies to enhance your
              experience, analyze usage, and provide personalized content.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Types of Cookies We Use</h2>

            <div className="space-y-6 mt-6">
              <div className="p-4 bg-muted rounded-lg">
                <h3 className="text-lg font-semibold mb-2">3.1 Strictly Necessary Cookies</h3>
                <p className="mb-2">
                  These cookies are essential for the platform to function and cannot be disabled.
                </p>
                <table className="w-full mt-4 text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Cookie Name</th>
                      <th className="text-left py-2">Purpose</th>
                      <th className="text-left py-2">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-2 font-mono">next-auth.session-token</td>
                      <td className="py-2">Authentication session</td>
                      <td className="py-2">7 days</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 font-mono">next-auth.csrf-token</td>
                      <td className="py-2">Security (CSRF protection)</td>
                      <td className="py-2">Session</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h3 className="text-lg font-semibold mb-2">3.2 Functional Cookies</h3>
                <p className="mb-2">
                  These cookies remember your preferences and choices.
                </p>
                <table className="w-full mt-4 text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Cookie Name</th>
                      <th className="text-left py-2">Purpose</th>
                      <th className="text-left py-2">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-2 font-mono">haiec-cookie-consent</td>
                      <td className="py-2">Stores your cookie preferences</td>
                      <td className="py-2">365 days</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 font-mono">theme-preference</td>
                      <td className="py-2">Stores light/dark mode preference</td>
                      <td className="py-2">365 days</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h3 className="text-lg font-semibold mb-2">3.3 Analytics Cookies</h3>
                <p className="mb-2">
                  These cookies help us understand how you use the platform (only if you accept).
                </p>
                <table className="w-full mt-4 text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Service</th>
                      <th className="text-left py-2">Purpose</th>
                      <th className="text-left py-2">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-2">Vercel Analytics</td>
                      <td className="py-2">Anonymized usage statistics</td>
                      <td className="py-2">Varies</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h3 className="text-lg font-semibold mb-2">3.4 Marketing Cookies</h3>
                <p className="mb-2">We do not currently use marketing cookies.</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Third-Party Cookies</h2>
            <p>Some cookies are set by third-party services that appear on our platform:</p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>
                <strong>Stripe:</strong> Payment processing (necessary for checkout)
              </li>
              <li>
                <strong>Vercel:</strong> Hosting and analytics (if you accept analytics cookies)
              </li>
            </ul>
            <p className="mt-4">
              These third parties have their own privacy policies and cookie policies.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. How to Manage Cookies</h2>

            <h3 className="text-xl font-semibold mt-6 mb-3">5.1 Cookie Consent Banner</h3>
            <p>
              When you first visit our platform, you will see a cookie consent banner. You can:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>Accept all cookies</li>
              <li>Decline non-essential cookies</li>
            </ul>
            <p className="mt-4">
              Your choice will be remembered for 365 days. You can change your preferences at any
              time by clearing your cookies or contacting us.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">5.2 Browser Settings</h3>
            <p>Most browsers allow you to:</p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>View and delete cookies</li>
              <li>Block all cookies</li>
              <li>Block third-party cookies</li>
              <li>Delete cookies when you close your browser</li>
            </ul>

            <p className="mt-4">How to manage cookies in popular browsers:</p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>
                <strong>Chrome:</strong> Settings &gt; Privacy and security &gt; Cookies
              </li>
              <li>
                <strong>Firefox:</strong> Settings &gt; Privacy & Security &gt; Cookies and Site Data
              </li>
              <li>
                <strong>Safari:</strong> Preferences &gt; Privacy &gt; Cookies and website data
              </li>
              <li>
                <strong>Edge:</strong> Settings &gt; Cookies and site permissions
              </li>
            </ul>

            <p className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <strong>Note:</strong> Blocking all cookies may affect the functionality of the
              platform. Strictly necessary cookies are required for the platform to work.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Do Not Track (DNT)</h2>
            <p>
              Some browsers have a &quot;Do Not Track&quot; feature that lets you tell websites you do not
              want to have your online activities tracked. We respect DNT signals and will not track
              users who have DNT enabled.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Local Storage</h2>
            <p>
              In addition to cookies, we use browser local storage to store certain preferences:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-4">
              <li>
                <code className="bg-muted px-2 py-1 rounded">cookieConsent</code> - Your cookie
                consent decision
              </li>
              <li>
                <code className="bg-muted px-2 py-1 rounded">cookieConsentDate</code> - When you
                made the decision
              </li>
            </ul>
            <p className="mt-4">
              Local storage data is stored only on your device and is not transmitted to our servers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Updates to This Policy</h2>
            <p>
              We may update this Cookie Policy from time to time. The &quot;Last Updated&quot; date at the
              top indicates when changes were last made. Significant changes will be communicated
              through the platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Contact Us</h2>
            <p>If you have questions about our use of cookies, contact us:</p>
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p>
                <strong>Email:</strong> privacy@haiec.com
                <br />
                <strong>Support:</strong> support@haiec.com
              </p>
            </div>
          </section>

          <section className="mt-12 pt-8 border-t">
            <div className="flex gap-4">
              <Link
                href="/privacy"
                className="text-primary underline hover:text-primary/80"
              >
                Privacy Policy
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
