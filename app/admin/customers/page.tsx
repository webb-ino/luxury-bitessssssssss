'use client';

import React, { useEffect, useState } from 'react';
import { siteConfig } from '@/lib/siteConfig';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  onSnapshot,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { format } from 'date-fns';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  createdAt: Timestamp;
  orders: number;
  totalSpent: number;
  lastOrderAt?: Timestamp;
  status?: 'active' | 'inactive';
}

export default function AdminCustomersPage() {
  const { t, lang } = useI18n();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, 'customers'), orderBy('totalSpent', 'desc')),
      (snap) => {
        const customersData: Customer[] = [];
        snap.forEach((doc) => {
          const data = doc.data();
          customersData.push({
            id: doc.id,
            name: data.name,
            phone: data.phone,
            email: data.email,
            createdAt: data.createdAt,
            orders: data.orders || 0,
            totalSpent: data.totalSpent || 0,
            lastOrderAt: data.lastOrderAt,
            status: data.status,
          });
        });
        setCustomers(customersData);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const formatCurrency = (amount: number) => {
    return `${siteConfig.cafe.fulfilment.currencySymbol}${amount.toLocaleString('en-IN')}`;
  };

  const formatDate = (ts: Timestamp) => {
    return format(ts.toDate(), lang === 'hi' ? 'dd MMM yyyy' : 'MMM dd, yyyy');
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
        <h1 className="font-display text-2xl font-semibold text-ink">
          {t.admin.nav.customers}
        </h1>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-ink/5">
              <tr>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.customers?.table?.name || 'Name'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.customers?.table?.phone || 'Phone'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.customers?.table?.email || 'Email'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.customers?.table?.orders || 'Orders'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.customers?.table?.totalSpent || 'Total spent'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.customers?.table?.lastOrder || 'Last order'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.common.actions || 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa/10">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-saffron/5 transition-colors">
                  <td className="px-4 py-3 font-body text-sm text-ink">
                    {customer.name}
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-cocoa">
                    {customer.phone}
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-cocoa">
                    {customer.email || '—'}
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-ink">
                    {customer.orders}
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-ink font-medium">
                    {formatCurrency(customer.totalSpent)}
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-cocoa">
                    {customer.lastOrderAt && formatDate(customer.lastOrderAt)}
                    {customer.lastOrderAt && customer.status === 'inactive' ? (
                      <span className="text-xs bg-red-100 text-red-800 px-1 rounded">
                        {t.common.inactive || 'Inactive'}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      className="font-body text-sm text-saffron hover:underline"
                    >
                      {t.admin.common.view || 'View'}
                    </button>
                  </td>
                </tr>
              ))}
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-cocoa font-body">
                    {t.admin.common.empty}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}