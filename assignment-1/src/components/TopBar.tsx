'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Bell, ChevronRight, Menu, AlertCircle, Clock, CreditCard, CheckCircle2
} from 'lucide-react';
import { InvoiceStore, SubscriptionStore, PaymentStore, CustomerStore, seedIfEmpty } from '@/lib/store';
import { formatCurrency, daysUntil } from '@/lib/utils';

const labels: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/customers': 'Customers',
  '/products': 'Products & Pricing',
  '/subscriptions': 'Subscriptions',
  '/invoices': 'Invoices',
  '/payments': 'Payments',
};

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  href: string;
  type: 'danger' | 'warning' | 'info';
}

interface TopBarProps {
  onMenuClick?: () => void;
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  const pathname = usePathname();
  const base = '/' + (pathname.split('/')[1] || '');
  const label = labels[base] || 'BillingPro';

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    seedIfEmpty();
    const customers = CustomerStore.getAll();
    const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || 'Customer';

    const items: NotificationItem[] = [];

    InvoiceStore.getAll()
      .filter(i => i.status === 'overdue')
      .forEach(inv => {
        items.push({
          id: `inv-${inv.id}`,
          title: `Overdue Invoice ${inv.invoiceNumber}`,
          desc: `${getCustomerName(inv.customerId)} · ${formatCurrency(inv.total)}`,
          href: `/invoices/${inv.id}`,
          type: 'danger',
        });
      });

    PaymentStore.getAll()
      .filter(p => p.status === 'failed')
      .forEach(pay => {
        items.push({
          id: `pay-${pay.id}`,
          title: 'Failed Payment',
          desc: `${getCustomerName(pay.customerId)} · ${formatCurrency(pay.amount)}`,
          href: '/payments',
          type: 'danger',
        });
      });

    SubscriptionStore.getAll()
      .filter(s => s.status === 'active' && daysUntil(s.currentPeriodEnd) <= 7 && daysUntil(s.currentPeriodEnd) >= 0)
      .forEach(sub => {
        const d = daysUntil(sub.currentPeriodEnd);
        items.push({
          id: `sub-${sub.id}`,
          title: `Renewal in ${d === 0 ? 'today' : `${d}d`}`,
          desc: getCustomerName(sub.customerId),
          href: `/subscriptions/${sub.id}`,
          type: 'warning',
        });
      });

    setNotifications(items);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="topbar">
      <button
        className="btn btn-secondary btn-icon topbar-menu-btn"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        <Menu size={18} />
      </button>

      <div className="topbar-breadcrumb">
        <span>BillingPro</span>
        <ChevronRight size={14} />
        <span className="topbar-breadcrumb-current">{label}</span>
      </div>

      <div className="topbar-actions">
        <div className="topbar-badge">
          <span className="topbar-dot" />
          Live
        </div>

        <div ref={dropdownRef} style={{ position: 'relative' }}>
          <button
            className="btn btn-secondary btn-sm btn-icon"
            title="Notifications"
            aria-label="Notifications"
            onClick={() => setOpen(o => !o)}
            style={{ position: 'relative' }}
          >
            <Bell size={16} />
            {notifications.length > 0 && (
              <span style={{
                position: 'absolute',
                top: -4,
                right: -4,
                minWidth: 16,
                height: 16,
                padding: '0 4px',
                borderRadius: 999,
                background: 'var(--danger)',
                color: '#fff',
                fontSize: 10,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid var(--bg-surface)',
              }}>
                {notifications.length}
              </span>
            )}
          </button>

          {open && (
            <div style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 8px)',
              width: 320,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 200,
              overflow: 'hidden',
            }}>
              <div style={{
                padding: '12px 16px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                  Alerts & Notifications
                </span>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {notifications.length} active
                </span>
              </div>

              {notifications.length === 0 ? (
                <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  <CheckCircle2 size={24} style={{ color: 'var(--success)', marginBottom: 6 }} />
                  <div>All caught up! No urgent alerts.</div>
                </div>
              ) : (
                <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                  {notifications.map(item => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        padding: '12px 16px',
                        borderBottom: '1px solid var(--border)',
                        textDecoration: 'none',
                        transition: 'background var(--transition)',
                      }}
                    >
                      <div style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        background: item.type === 'danger' ? 'var(--danger-muted)' : 'var(--warning-muted)',
                        color: item.type === 'danger' ? 'var(--danger)' : 'var(--warning)',
                      }}>
                        {item.id.startsWith('pay-') ? <CreditCard size={14} /> : item.type === 'danger' ? <AlertCircle size={14} /> : <Clock size={14} />}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {item.desc}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
