'use client';

import { getGreeting } from '@/lib/utils';
import Link from 'next/link';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="main-header">
      <div className="main-header-greeting">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="mobile-toggle" onClick={onToggleSidebar}>
            ☰
          </button>
          <div>
            <h2>{getGreeting()} 👋</h2>
            <p>{dateStr}</p>
          </div>
        </div>
      </div>
      <div className="main-header-actions">
        <Link href="/dashboard/expenses" className="btn btn-primary">
          ＋ Add Expense
        </Link>
      </div>
    </header>
  );
}
