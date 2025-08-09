// app/subscription-required/page.js
import Link from 'next/link';

export default function SubscriptionRequiredPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-lg rounded-2xl p-8 max-w-lg text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
          Upgrade Required
        </h1>
        <p className="text-gray-600 mb-6">
          This feature is only available to users on the <span className="font-semibold text-blue-600">Pro</span> or higher subscription plan.
        </p>
        <Link
          href="/pricing"
          className="inline-block bg-red_foreground hover:bg-background hover:text-foreground border hover:border-foreground text-white font-semibold py-2 px-4 rounded-lg transition"
        >
          View Plans & Upgrade
        </Link>
        <div className="mt-4">
          <Link href="/" className="text-sm text-gray-500 hover:underline">
            Go back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
