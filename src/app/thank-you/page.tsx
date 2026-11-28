import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <div className="text-center max-w-lg">
        <div className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle size={32} />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">You&apos;re on the list!</h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg mb-10 leading-relaxed">
          Thanks for joining the waitlist. I&apos;ll reach out via email shortly to 
          discuss your business needs and early access availability.
        </p>
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 transition-all"
        >
          Back to homepage <ArrowRight size={20} />
        </Link>
      </div>
    </div>
  );
}
