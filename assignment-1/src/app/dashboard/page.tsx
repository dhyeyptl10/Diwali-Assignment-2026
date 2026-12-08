'use client';

import { useEffect, useState } from 'react';
import { getDashboardStats, seedIfEmpty } from '@/lib/store';
import { formatCurrency, formatDate, daysUntil } from '@/lib/utils';
import Badge from '@/components/Badge';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart
} from 'recharts';
import {
  TrendingUp, Users, Zap, FileText, AlertTriangle,
  Clock, ArrowUpRight, DollarSign, RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import type { DashboardStats } from '@/lib/types';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '10px',
      padding: '10px 14px',
      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
    }}>
      <p style={{ color: '#64748b', fontSize: 12, marginBottom: 4 }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color || '#4f46e5', fontWeight: 600, fontSize: 14 }}>
          {p.name === 'revenue' ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    seedIfEmpty();
    setStats(getDashboardStats() as DashboardStats);
  }, []);

  if (!stats) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '50vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Monthly Recurring Revenue',
      value: formatCurrency(stats.mrr),
      icon: TrendingUp,
      color: '#4f46e5',
      bg: 'rgba(79,70,229,0.1)',
      change: '+12.4%',
      changeDir: 'up',
      href: '/subscriptions',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: '#16a34a',
      bg: 'rgba(22,163,74,0.1)',
      change: '+8.1%',
      changeDir: 'up',
      href: '/payments',
    },
    {
      label: 'Active Subscriptions',
      value: stats.activeSubscriptions.toString(),
      icon: Zap,
      color: '#2563eb',
      bg: 'rgba(37,99,235,0.1)',
      change: '+3 this month',
      changeDir: 'up',
      href: '/subscriptions',
    },
    {
      label: 'Total Customers',
      value: stats.totalCustomers.toString(),
      icon: Users,
      color: '#7c3aed',
      bg: 'rgba(124,58,237,0.1)',
      change: 'All time',
      changeDir: 'neutral',
      href: '/customers',
    },
    {
      label: 'Pending Invoices',
      value: stats.pendingInvoices.toString(),
      icon: FileText,
      color: '#d97706',
      bg: 'rgba(217,119,6,0.1)',
      change: 'Awaiting payment',
      changeDir: 'neutral',
      href: '/invoices',
    },
    {
      label: 'Overdue Invoices',
      value: stats.overdueInvoices.toString(),
      icon: AlertTriangle,
      color: '#dc2626',
      bg: 'rgba(220,38,38,0.1)',
      change: 'Requires action',
      changeDir: stats.overdueInvoices > 0 ? 'down' : 'neutral',
      href: '/invoices',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="page-subtitle">Your billing overview at a glance</p>
        </div>
        <div className="page-header-actions">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => { seedIfEmpty(); setStats(getDashboardStats() as DashboardStats); }}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <Link href="/invoices" className="btn btn-primary btn-sm">
            <FileText size={14} />
            New Invoice
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="stat-card" style={{ textDecoration: 'none' }}>
              <div className="stat-card-header">
                <span className="stat-card-label">{card.label}</span>
                <div className="stat-card-icon" style={{ background: card.bg }}>
                  <Icon size={18} style={{ color: card.color }} />
                </div>
              </div>
              <div className="stat-card-value">{card.value}</div>
              <div className={`stat-card-change ${card.changeDir}`}>
                {card.changeDir === 'up' && <ArrowUpRight size={12} />}
                {card.change}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Revenue Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <div className="chart-title">Monthly Revenue</div>
              <div className="chart-subtitle">Revenue collected over last 6 months</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats.monthlyRevenueTrend}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2.5} fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Subscriptions Chart */}
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <div className="chart-title">New Subscriptions</div>
              <div className="chart-subtitle">Subscriptions added each month</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.monthlyRevenueTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="subscriptions" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid-2">
        {/* Upcoming Renewals */}
        <div className="table-wrapper">
          <div className="table-header-row">
            <div className="table-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={16} style={{ color: 'var(--warning)' }} />
              Upcoming Renewals
            </div>
            <Link href="/subscriptions" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {stats.upcomingRenewals.length === 0 ? (
            <div className="table-empty">
              <div className="table-empty-text">No upcoming renewals in 30 days</div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Plan</th>
                  <th>Renews In</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {stats.upcomingRenewals.map(({ subscription, customer, plan }) => (
                  <tr key={subscription.id}>
                    <td>
                      <Link href={`/customers/${customer.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {customer.name}
                      </Link>
                    </td>
                    <td>{plan.name}</td>
                    <td>
                      <span style={{ color: daysUntil(subscription.currentPeriodEnd) <= 3 ? 'var(--danger)' : 'var(--warning)', fontWeight: 600 }}>
                        {daysUntil(subscription.currentPeriodEnd)}d
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-accent)', fontWeight: 600 }}>
                      {formatCurrency(plan.price * subscription.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent Payments */}
        <div className="table-wrapper">
          <div className="table-header-row">
            <div className="table-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <DollarSign size={16} style={{ color: 'var(--success)' }} />
              Recent Payments
            </div>
            <Link href="/payments" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {stats.recentPayments.length === 0 ? (
            <div className="table-empty">
              <div className="table-empty-text">No payments recorded yet</div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Invoice</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{payment.customerName}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{payment.invoiceNumber}</td>
                    <td style={{ color: payment.status === 'successful' ? 'var(--success)' : 'var(--text-secondary)', fontWeight: 600 }}>
                      {formatCurrency(payment.amount)}
                    </td>
                    <td><Badge status={payment.status} dot /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
