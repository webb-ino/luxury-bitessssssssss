'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/lib/siteConfig';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import { format } from 'date-fns';

interface OrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: Timestamp;
  customer: { name: string; phone: string };
}

interface Stats {
  ordersToday: number;
  revenueToday: number;
  pendingOrders: number;
  totalProducts: number;
}

export default function AdminOverviewPage() {
  const { t, lang } = useI18n();
  const [stats, setStats] = useState<Stats>({
    ordersToday: 0,
    revenueToday: 0,
    pendingOrders: 0,
    totalProducts: 0,
  });
  const [recentOrders, setRecentOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const ordersRef = collection(db, 'orders');
    const productsRef = collection(db, 'products');
    const dailyStatsRef = collection(db, 'daily_stats');

    // Subscribe to today's stats
    const unsubscribeStats = onSnapshot(
      query(dailyStatsRef, where('date', '==', today)),
      (snap) => {
        let ordersToday = 0;
        let revenueToday = 0;
        snap.forEach((doc) => {
          const data = doc.data();
          ordersToday += data.orders ?? 0;
          revenueToday += data.revenue ?? 0;
        });
        setStats((prev) => ({ ...prev, ordersToday, revenueToday }));
      }
    );

    // Subscribe to pending orders count
    const unsubscribePending = onSnapshot(
      query(ordersRef, where('status', '==', 'pending')),
      (snap) => {
        setStats((prev) => ({ ...prev, pendingOrders: snap.size }));
      }
    );

    // Subscribe to total products
    const unsubscribeProducts = onSnapshot(
      query(productsRef, where('hidden', '!=', true)),
      (snap) => {
        setStats((prev) => ({ ...prev, totalProducts: snap.size }));
      }
    );

    // Recent orders (last 5)
    const unsubscribeRecent = onSnapshot(
      query(ordersRef, orderBy('createdAt', 'desc'), limit(5)),
      (snap) => {
        const orders: OrderSummary[] = [];
        snap.forEach((doc) => {
          const data = doc.data();
          orders.push({
            id: doc.id,
            orderNumber: data.orderNumber,
            status: data.status,
            total: data.total,
            createdAt: data.createdAt,
            customer: data.customer,
          });
        });
        setRecentOrders(orders);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeStats();
      unsubscribePending();
      unsubscribeProducts();
      unsubscribeRecent();
    };
  }, []);

  const formatCurrency = (amount: number) => {
    return `${siteConfig.cafe.fulfilment.currencySymbol}${amount.toLocaleString('en-IN')}`;
  };

  const formatDate = (ts: Timestamp) => {
    return format(ts.toDate(), lang === 'hi' ? 'dd MMM yyyy, HH:mm' : 'MMM dd, yyyy HH:mm');
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-saffron/10 text-saffron',
      confirmed: 'bg-blue-100 text-blue-700',
      preparing: 'bg-purple-100 text-purple-700',
      ready: 'bg-green-100 text-green-700',
      completed: 'bg-gray-100 text-gray-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-paper text-ink">
        <div className="flex-1 flex items-center justify-center">
          <p className="font-body text-cocoa animate-pulse">{t.admin.common.loading}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <h1 className="font-display text-2xl font-semibold text-ink mb-8">
          {t.admin.nav.overview}
        </h1>

        {/* Stats Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            label={t.admin.overview?.ordersToday || 'Orders today'}
            value={stats.ordersToday}
            icon="📦"
          />
          <StatCard
            label={t.admin.overview?.revenueToday || "Today's revenue"}
            value={formatCurrency(stats.revenueToday)}
            icon="💰"
          />
          <StatCard
            label={t.admin.overview?.pendingOrders || 'Pending orders'}
            value={stats.pendingOrders}
            icon="⏳"
          />
          <StatCard
            label={t.admin.overview?.totalProducts || 'Active products'}
            value={stats.totalProducts}
            icon="🍰"
          />
        </div>

        {/* Recent Orders */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              {t.admin.overview?.recentOrders || 'Recent orders'}
            </h2>
            <Link
              href="/admin/orders"
              className="text-sm font-body text-saffron hover:underline"
            >
              {t.admin.common.viewAll}
            </Link>
          </div>

          <div className="bg-cream rounded-xl border border-cocoa/20 overflow-hidden">
            {recentOrders.length === 0 ? (
              <div className="p-8 text-center text-cocoa font-body">
                {t.admin.common.empty}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-ink/5">
                    <tr>
                      <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                        {t.admin.orders?.table?.order || 'Order'}
                      </th>
                      <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                        {t.admin.orders?.table?.customer || 'Customer'}
                      </th>
                      <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                        {t.admin.orders?.table?.total || 'Total'}
                      </th>
                      <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                        {t.admin.orders?.table?.status || 'Status'}
                      </th>
                      <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                        {t.admin.orders?.table?.date || 'Date'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cocoa/10">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-saffron/5 transition-colors">
                        <td className="px-4 py-3 font-body text-sm text-ink">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="font-medium text-saffron hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-body text-sm text-cocoa">
                          {order.customer.name} ({order.customer.phone})
                        </td>
                        <td className="px-4 py-3 font-body text-sm text-ink font-medium">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="px-4 py-3">{statusBadge(order.status)}</td>
                        <td className="px-4 py-3 font-body text-sm text-cocoa">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="bg-cream rounded-xl border border-cocoa/20 p-5">
      <div className="flex items-center gap-3">
        <span className="text-3xl">{icon}</span>
        <div>
          <p className="font-body text-sm text-cocoa">{label}</p>
          <p className="font-display text-2xl font-semibold text-ink mt-1">{value}</p>
        </div>
      </div>
    </div>
  );
}