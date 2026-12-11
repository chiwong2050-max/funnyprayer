import type { ReactNode } from 'react';

export const metadata = {
  title: 'Admin — FunnyPrayer',
  description:
    'FunnyPrayer admin: review submissions, manage the daily schedule, and read reports and feedback.',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
