'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, HeartHandshake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HEADING_FONT } from '@/lib/theme';

/** Top‑bar primary links — at most 4‑5, shown always in the header. */
const TOP_BAR_LINKS = [
  { href: '/today', label: "Today's prayer" },
  { href: '/submit', label: 'Submit a prayer' },
  { href: '/videos', label: 'Videos' },
  { href: '/categories', label: 'Categories' },
];

/** All navigation links — used by the mobile / dropdown menu. */
const ALL_LINKS = [
  { href: '/today', label: "Today's prayer" },
  { href: '/prayers', label: 'Browse prayers' },
  { href: '/journal', label: 'Journal' },
  { href: '/videos', label: 'Videos' },
  { href: '/categories', label: 'Categories' },
  { href: '/saved', label: 'Saved prayers' },
  { href: '/submit', label: 'Submit a prayer' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
  { href: '/terms', label: 'Terms' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/admin', label: 'Admin' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header
      className="sticky top-0 z-40 bg-[#FFF9EE]/95 border-b-2 border-[#F0E4D3]"
      style={{ backdropFilter: 'blur(4px)' }}
    >
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2">
          <HeartHandshake className="w-7 h-7 text-[#F4795B]" />
          <span className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>FunnyPrayer</span>
        </Link>

        {/* Top‑bar: always‑visible primary links (4‑5 items per the 3‑zone standard). */}
        <div className="hidden sm:flex items-center gap-4">
          {TOP_BAR_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`font-semibold ${pathname === link.href ? 'bg-[#FFD54A] text-[#3A2E2A]' : 'text-[#2C6E9B] hover:bg-[#FFF6DC]'}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Button
          onClick={() => setOpen(!open)}
          variant="outline"
          className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] font-bold"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="w-4 h-4 mr-2" /> : <Menu className="w-4 h-4 mr-2" />}
          Menu
        </Button>
      </div>
      {open && (
        <nav className="border-t-2 border-[#F0E4D3] bg-[#FFF9EE]">
          <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col gap-1">
            {ALL_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`px-3 py-2 rounded-xl font-semibold ${active ? 'bg-[#FFD54A] text-[#3A2E2A]' : 'text-[#2C6E9B] hover:bg-[#FFF6DC]'}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
