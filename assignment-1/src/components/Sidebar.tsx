'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, Package, CreditCard,
  FileText, Zap, Sparkles, X
} from 'lucide-react';

const navItems = [
  {
    label: 'Overview',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Billing & Revenue',
    items: [
      { href: '/customers', label: 'Customers', icon: Users },
      { href: '/products', label: 'Products & Pricing', icon: Package },
      { href: '/subscriptions', label: 'Subscriptions', icon: Zap },
      { href: '/invoices', label: 'Invoices', icon: FileText },
      { href: '/payments', label: 'Payments', icon: CreditCard },
    ],
  },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
        <Link href="/dashboard" className="sidebar-logo" style={{ borderBottom: 'none', flex: 1 }} onClick={onClose}>
          <div className="sidebar-logo-icon">
            <Sparkles size={18} />
          </div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">BillingPro</span>
            <span className="sidebar-logo-tagline">Subscription Suite</span>
          </div>
        </Link>
        {onClose && (
          <button
            className="btn btn-ghost btn-icon topbar-menu-btn"
            onClick={onClose}
            aria-label="Close menu"
            style={{ marginRight: 12 }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map((section) => (
          <div key={section.label}>
            <div className="nav-section-label">{section.label}</div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <Icon size={17} className="nav-item-icon" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-avatar">DP</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">Dhyey Patel</div>
          <div className="sidebar-user-role">Workspace Admin</div>
        </div>
      </div>
    </aside>
  );
}
