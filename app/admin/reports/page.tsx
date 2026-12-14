'use client';

import React, { useEffect, useState } from 'react';
import { siteConfig } from '@/lib/siteConfig';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';

interface WeeklyReport {
  id: string;
  dateRange: string;
  totalRevenue: number;
  totalOrders: number;
  newCustomers: number;
  returningCustomers: number;
  averageOrderValue: number;
  createdAt: Timestamp;
}

interface MonthlyReport {
  id: string;
  month: string;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  topProduct: string;
  createdAt: Timestamp;
}

export default function AdminReportsPage() {
  const { t } = useI18n();
  const [weeklyReports, setWeeklyReports] = useState<WeeklyReport[]>([]);
  const [monthlyReports, setMonthlyReports] = useState<MonthlyReport[]>([]);

  useEffect(() => {
    let cancelled = false;

    // Fetch weekly reports
    const unsubscribeWeekly = onSnapshot(
      query(collection(db, 'weekly_reports'), orderBy('createdAt', 'desc')),
      (snap) => {
        if (cancelled) return;
        const reports: WeeklyReport[] = [];
        snap.forEach((doc) => {
          const data = doc.data();
          reports.push({
            id: doc.id,
            dateRange: data.dateRange || '',
            totalRevenue: data.totalRevenue || 0,
            totalOrders: data.totalOrders || 0,
            newCustomers: data.newCustomers || 0,
            returningCustomers: data.returningCustomers || 0,
            averageOrderValue: data.averageOrderValue || 0,
            createdAt: data.createdAt,
          });
        });
        setWeeklyReports(reports);
      }
    );

    // Fetch monthly reports
    const unsubscribeMonthly = onSnapshot(
      query(collection(db, 'monthly_reports'), orderBy('createdAt', 'desc')),
      (snap) => {
        if (cancelled) return;
        const reports: MonthlyReport[] = [];
        snap.forEach((doc) => {
          const data = doc.data();
          reports.push({
            id: doc.id,
            month: data.month || '',
            totalRevenue: data.totalRevenue || 0,
            totalOrders: data.totalOrders || 0,
            averageOrderValue: data.averageOrderValue || 0,
            topProduct: data.topProduct || '—',
            createdAt: data.createdAt,
          });
        });
        setMonthlyReports(reports);
      }
    );

    return () => {
      cancelled = true;
      unsubscribeWeekly();
      unsubscribeMonthly();
    };
  }, []);

  const formatCurrency = (amount: number) => {
    return `${siteConfig.cafe.fulfilment.currencySymbol}${amount.toLocaleString('en-IN')}`;
  };

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <h1 className="font-display text-2xl font-semibold text-ink">
          {t.admin.nav.reports}
        </h1>

        {/* Weekly Reports */}
        <section className="bg-cream rounded-xl border border-cocoa/20 p-6 mb-8">
          <h2 className="font-display text-lg font-semibold text-ink mb-4">
            {t.admin.reports?.weekly || 'Weekly reports'}
          </h2>
          {weeklyReports.length === 0 ? (
            <div className="p-8 text-center text-cocoa font-body">
              {t.admin.common.empty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-ink/5">
                  <tr>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.weeklyDateRange || 'Date range'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.weeklyRevenue || 'Revenue'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.weeklyOrders || 'Orders'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.weeklyNewCustomers || 'New customers'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.weeklyReturningCustomers || 'Returning customers'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.weeklyAvgOrder || 'Avg order'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.common.actions || 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cocoa/10">
                  {weeklyReports.map((report) => (
                    <tr key={report.id} className="hover:bg-saffron/5 transition-colors">
                      <td className="px-4 py-3 font-body text-sm text-cocoa">
                        {report.dateRange || '—'}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink font-medium">
                        {formatCurrency(report.totalRevenue)}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink">
                        {report.totalOrders}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-cocoa">
                        {report.newCustomers}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-cocoa">
                        {report.returningCustomers}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink font-medium">
                        {formatCurrency(report.averageOrderValue)}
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
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Monthly Reports */}
        <section className="bg-cream rounded-xl border border-cocoa/20 p-6">
          <h2 className="font-display text-lg font-semibold text-ink mb-4">
            {t.admin.reports?.monthly || 'Monthly reports'}
          </h2>
          {monthlyReports.length === 0 ? (
            <div className="p-8 text-center text-cocoa font-body">
              {t.admin.common.empty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-ink/5">
                  <tr>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.monthlyMonth || 'Month'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.monthlyRevenue || 'Revenue'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.monthlyOrders || 'Orders'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.monthlyAvgOrder || 'Avg order'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.reports?.monthlyTopProduct || 'Top product'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.common.actions || 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cocoa/10">
                  {monthlyReports.map((report) => (
                    <tr key={report.id} className="hover:bg-saffron/5 transition-colors">
                      <td className="px-4 py-3 font-body text-sm text-cocoa">
                        {report.month || '—'}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink font-medium">
                        {formatCurrency(report.totalRevenue)}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink">
                        {report.totalOrders}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink font-medium">
                        {formatCurrency(report.averageOrderValue)}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-cocoa">
                        {report.topProduct || '—'}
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
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}