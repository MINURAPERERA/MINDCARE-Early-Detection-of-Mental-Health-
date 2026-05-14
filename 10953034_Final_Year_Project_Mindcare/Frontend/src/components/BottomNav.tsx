'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Mic, Timer, HeartPulse, ShieldAlert, ClipboardList } from 'lucide-react';

const navItems = [
  { href: '/', icon: Home },
  { href: '/assessment', icon: Mic },
  { href: '/survey', icon: ClipboardList },
  { href: '/focus', icon: Timer },
  { href: '/vault', icon: HeartPulse },
  { href: '/support', icon: ShieldAlert },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-4 left-0 right-0 z-50 md:hidden flex justify-center px-4 pointer-events-none">
      <nav
        className="bg-[#111111] p-2 rounded-full shadow-2xl pointer-events-auto"
        style={{ width: '100%', maxWidth: '380px' }}
      >
        <ul className="flex items-center justify-between px-2">
          {navItems.map(({ href, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className="flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-300 relative"
                  style={{
                    color: isActive ? '#111111' : '#9ca3af',
                    background: isActive ? '#FFD54F' : 'transparent',
                    transform: isActive ? 'scale(1.05)' : 'scale(1)',
                  }}
                >
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
