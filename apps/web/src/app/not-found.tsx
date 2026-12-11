import Link from 'next/link';
import { HEADING_FONT } from '@/lib/theme';

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
      <h1 className={`${HEADING_FONT} text-5xl font-bold text-[#3A2E2A]`}>Page not found</h1>
      <p className="text-lg text-[#5A4A42]">
        This page seems to have wandered off — perhaps to find the other sock.
      </p>
      <Link
        href="/"
        className="inline-block text-[#2C6E9B] font-semibold underline underline-offset-4"
      >
        Back to today&apos;s prayer
      </Link>
    </div>
  );
}
