'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Mic, Timer, HeartPulse, ShieldAlert, Sparkles, ClipboardList } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/assessment', label: 'Check-in', icon: Mic },
  { href: '/survey', label: 'Survey', icon: ClipboardList },
  { href: '/focus', label: 'Focus', icon: Timer },
  { href: '/vault', label: 'Vault', icon: HeartPulse },
  { href: '/support', label: 'Support', icon: ShieldAlert },
];

export default function SideNav() {
  const pathname = usePathname();

  return (
    <aside
      className="fixed top-0 bottom-0 left-0 z-50 hidden md:flex flex-col items-center py-8 px-4"
      style={{
        width: '88px',
        background: '#ffffff',
      }}
    >

      {/* Nav items */}
      <nav className="flex flex-col gap-16 flex-1 justify-center">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="group flex items-center justify-center transition-all duration-200"
              title={label}
            >
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200"
                style={{
                  background: isActive ? '#111111' : 'transparent',
                }}
              >
                <Icon
                  size={26}
                  strokeWidth={2}
                  className="transition-all duration-200"
                  style={{
                    color: isActive ? 'white' : '#6b7280',
                  }}
                />
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}