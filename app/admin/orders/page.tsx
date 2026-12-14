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
  getDocs,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  startAfter,
  DocumentSnapshot,
} from 'firebase/firestore';
import { format } from 'date-fns';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  customer: { name: string; phone: string; email?: string };
  fulfilment: { type: string; address?: string; timeSlot?: string };
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
}

interface FilterState {
  status: string;
  dateFrom: string;
  dateTo: string;
  search: string;
}

export default function AdminOrdersPage() {
  const { t, lang } = useI18n();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterState>({
    status: '',
    dateFrom: '',
    dateTo: '',
    search: '',
  });
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const ordersRef = collection(db, 'orders');
    let q = query(ordersRef, orderBy('createdAt', 'desc'), limit(20));

    if (filter.status) {
      q = query(ordersRef, where('status', '==', filter.status), orderBy('createdAt', 'desc'), limit(20));
    }

    const unsubscribe = onSnapshot(q, (snap) => {
      const ordersData: Order[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        ordersData.push({
          id: doc.id,
          orderNumber: data.orderNumber,
          status: data.status,
          total: data.total,
          subtotal: data.subtotal,
          deliveryFee: data.deliveryFee,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
          customer: data.customer,
          fulfilment: data.fulfilment,
          items: data.items,
        });
      });
      setOrders(ordersData);
      setLastDoc(snap.docs[snap.docs.length - 1] || null);
      setHasMore(snap.docs.length === 20);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [filter.status]);

  const loadMore = () => {
    if (!lastDoc || !hasMore) return;
    setLoading(true);

    let q = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      startAfter(lastDoc),
      limit(20)
    );

    if (filter.status) {
      q = query(
        collection(db, 'orders'),
        where('status', '==', filter.status),
        orderBy('createdAt', 'desc'),
        startAfter(lastDoc),
        limit(20)
      );
    }

    getDocs(q).then((snap) => {
      const ordersData: Order[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        ordersData.push({
          id: doc.id,
          orderNumber: data.orderNumber,
          status: data.status,
          total: data.total,
          subtotal: data.subtotal,
          deliveryFee: data.deliveryFee,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
          customer: data.customer,
          fulfilment: data.fulfilment,
          items: data.items,
        });
      });
      setOrders((prev) => [...prev, ...ordersData]);
      setLastDoc(snap.docs[snap.docs.length - 1] || null);
      setHasMore(snap.docs.length === 20);
      setLoading(false);
    });
  };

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
    const statusKey = status as keyof typeof colors;
    const labelKey = status as 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${colors[statusKey] || 'bg-gray-100 text-gray-700'}`}>
        {t.admin.orders?.status?.[labelKey] || status}
      </span>
    );
  };

  const fulfilmentBadge = (type: string) => {
    const labels: Record<string, string> = {
      pickup: t.admin.orders?.fulfilment?.pickup || 'Pickup',
      delivery: t.admin.orders?.fulfilment?.delivery || 'Delivery',
    };
    return (
      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-leaf/10 text-leaf">
        {labels[type] || type}
      </span>
    );
  };

  if (loading && orders.length === 0) {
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
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-2xl font-semibold text-ink">
            {t.admin.nav.orders}
          </h1>
        </div>

        {/* Filters */}
        <div className="bg-cream rounded-xl border border-cocoa/20 p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block font-body text-xs text-cocoa mb-1">
                {t.admin.orders?.filters?.status || 'Status'}
              </label>
              <select
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
              >
                <option value="">{t.admin.orders?.filters?.allStatuses || 'All statuses'}</option>
                <option value="pending">{t.admin.orders?.status?.pending || 'Pending'}</option>
                <option value="confirmed">{t.admin.orders?.status?.confirmed || 'Confirmed'}</option>
                <option value="preparing">{t.admin.orders?.status?.preparing || 'Preparing'}</option>
                <option value="ready">{t.admin.orders?.status?.ready || 'Ready'}</option>
                <option value="completed">{t.admin.orders?.status?.completed || 'Completed'}</option>
                <option value="cancelled">{t.admin.orders?.status?.cancelled || 'Cancelled'}</option>
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block font-body text-xs text-cocoa mb-1">
                {t.admin.orders?.filters?.search || 'Search'}
              </label>
              <input
                type="text"
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                placeholder={t.admin.orders?.filters?.searchPlaceholder || 'Order number, customer name, phone...'}
                className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
              />
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-cream rounded-xl border border-cocoa/20 overflow-hidden">
          {orders.length === 0 ? (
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
                      {t.admin.orders?.table?.items || 'Items'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.orders?.table?.fulfilment || 'Fulfilment'}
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
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.common.actions || 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cocoa/10">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-saffron/5 transition-colors">
                      <td className="px-4 py-3 font-body text-sm text-ink">
                        <Link
                          href={`/admin/orders/detail?id=${order.id}`}
                          className="font-medium text-saffron hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-cocoa">
                        <div>{order.customer.name}</div>
                        <div className="text-xs">{order.customer.phone}</div>
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink">
                        <div className="flex flex-wrap gap-1">
                          {order.items.map((item, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-ink/5 rounded text-xs">
                              {item.name} × {item.quantity}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-cocoa">
                        {fulfilmentBadge(order.fulfilment.type)}
                        {order.fulfilment.timeSlot && (
                          <div className="text-xs mt-1">{order.fulfilment.timeSlot}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink font-medium">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-4 py-3">{statusBadge(order.status)}</td>
                      <td className="px-4 py-3 font-body text-sm text-cocoa">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/orders/detail?id=${order.id}`}
                          className="font-body text-sm text-saffron hover:underline"
                        >
                          {t.admin.common.view || 'View'}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {hasMore && (
            <div className="p-4 text-center border-t border-cocoa/10">
              <button
                onClick={loadMore}
                disabled={loading}
                className="px-6 py-2 font-body text-sm text-saffron hover:bg-saffron/10 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? t.admin.common.loading : t.admin.common.loadMore}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}