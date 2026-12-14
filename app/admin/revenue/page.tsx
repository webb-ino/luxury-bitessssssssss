'use client';

import React, { useEffect, useState } from 'react';
import { siteConfig } from '@/lib/siteConfig';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
} from 'firebase/firestore';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

interface DailyPoint {
  date: string;
  revenue: number;
  orders: number;
}

export default function AdminRevenuePage() {
  const { t, lang } = useI18n();
  const [days, setDays] = useState(30);
  const [points, setPoints] = useState<DailyPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [avgOrder, setAvgOrder] = useState(0);

  useEffect(() => {
    const fetchRevenue = async () => {
      setLoading(true);
      const from = format(startOfDay(subDays(new Date(), days - 1)), 'yyyy-MM-dd');
      const to = format(endOfDay(new Date()), 'yyyy-MM-dd');

      try {
        const snap = await getDocs(
          query(
            collection(db, 'daily_stats'),
            where('date', '>=', from),
            where('date', '<=', to),
            orderBy('date', 'asc')
          )
        );

        const dailyPoints: DailyPoint[] = [];
        let revenue = 0;
        let orders = 0;

        // Build a full series including days with no data
        const dataByDate = new Map<string, { revenue: number; orders: number }>();
        snap.forEach((doc) => {
          const data = doc.data();
          dataByDate.set(data.date, {
            revenue: data.revenue || 0,
            orders: data.orders || 0,
          });
        });

        for (let i = days - 1; i >= 0; i--) {
          const dateStr = format(subDays(new Date(), i), 'yyyy-MM-dd');
          const point = dataByDate.get(dateStr) || { revenue: 0, orders: 0 };
          dailyPoints.push({ date: dateStr, ...point });
          revenue += point.revenue;
          orders += point.orders;
        }

        setPoints(dailyPoints);
        setTotalRevenue(revenue);
        setTotalOrders(orders);
        setAvgOrder(orders > 0 ? Math.round(revenue / orders) : 0);
      } catch (error) {
        console.error('Failed to fetch revenue data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRevenue();
  }, [days]);

  const formatCurrency = (amount: number) => {
    return `${siteConfig.cafe.fulfilment.currencySymbol}${amount.toLocaleString('en-IN')}`;
  };

  const maxRevenue = Math.max(...points.map((p) => p.revenue), 1);
  const maxOrders = Math.max(...points.map((p) => p.orders), 1);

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
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-2xl font-semibold text-ink">
            {t.admin.nav.revenue}
          </h1>
          <div className="flex gap-2">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-4 py-2 font-body text-sm rounded-lg transition-colors ${
                  days === d
                    ? 'bg-saffron text-paper'
                    : 'bg-cream text-cocoa border border-cocoa/20 hover:bg-saffron/10'
                }`}
              >
                {d} {lang === 'hi' ? 'दिन' : 'days'}
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="grid gap-5 sm:grid-cols-3 mb-8">
          <div className="bg-cream rounded-xl border border-cocoa/20 p-5">
            <p className="font-body text-sm text-cocoa">
              {t.admin.revenue?.totalRevenue || 'Total revenue'}
            </p>
            <p className="font-display text-3xl font-semibold text-ink mt-1">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
          <div className="bg-cream rounded-xl border border-cocoa/20 p-5">
            <p className="font-body text-sm text-cocoa">
              {t.admin.revenue?.totalOrders || 'Orders'}
            </p>
            <p className="font-display text-3xl font-semibold text-ink mt-1">
              {totalOrders}
            </p>
          </div>
          <div className="bg-cream rounded-xl border border-cocoa/20 p-5">
            <p className="font-body text-sm text-cocoa">
              {t.admin.revenue?.avgOrder || 'Average order'}
            </p>
            <p className="font-display text-3xl font-semibold text-ink mt-1">
              {formatCurrency(avgOrder)}
            </p>
          </div>
        </div>

        {/* Revenue bar chart */}
        <section className="bg-cream rounded-xl border border-cocoa/20 p-6 mb-6">
          <h2 className="font-display text-lg font-semibold text-ink mb-4">
            {t.admin.revenue?.dailyRevenue || 'Revenue per day'}
          </h2>
          <div className="flex items-end gap-1 h-48">
            {points.map((point) => {
              const heightPct = (point.revenue / maxRevenue) * 100;
              return (
                <div
                  key={point.date}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                  title={`${point.date}: ${formatCurrency(point.revenue)} (${point.orders} orders)`}
                >
                  <div
                    className="w-full bg-saffron/80 hover:bg-saffron rounded-t transition-colors min-h-[2px]"
                    style={{ height: `${Math.max(heightPct, 1)}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between font-body text-xs text-cocoa mt-2">
            <span>{format(points[0]?.date || '', 'dd MMM')}</span>
            <span>{format(new Date(), 'dd MMM')}</span>
          </div>
        </section>

        {/* Orders bar chart */}
        <section className="bg-cream rounded-xl border border-cocoa/20 p-6">
          <h2 className="font-display text-lg font-semibold text-ink mb-4">
            {t.admin.revenue?.dailyOrders || 'Orders per day'}
          </h2>
          <div className="flex items-end gap-1 h-32">
            {points.map((point) => {
              const heightPct = (point.orders / maxOrders) * 100;
              return (
                <div
                  key={point.date}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative"
                  title={`${point.date}: ${point.orders} orders`}
                >
                  <div
                    className="w-full bg-leaf/80 hover:bg-leaf rounded-t transition-colors min-h-[2px]"
                    style={{ height: `${Math.max(heightPct, 1)}%` }}
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}