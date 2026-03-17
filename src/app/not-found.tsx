import Link from "next/link";
import { Home, PhoneCall, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-6">
      <div className="text-center max-w-lg">
        <p className="text-8xl font-black text-white mb-2">404</p>
        <h1 className="text-2xl font-bold text-white mb-3">Page Not Found</h1>
        <p className="text-slate-400 mb-10">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-900 font-bold rounded-lg hover:bg-gray-100 transition"
          >
            <Home className="w-4 h-4" /> Back to Home
          </Link>
          <Link
            href="/services"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 text-white font-bold rounded-lg border border-slate-700 hover:bg-slate-700 transition"
          >
            Services <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/contact"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 text-white font-bold rounded-lg border border-slate-700 hover:bg-slate-700 transition"
          >
            <PhoneCall className="w-4 h-4" /> Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
