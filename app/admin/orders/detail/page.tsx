'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { siteConfig } from '@/lib/siteConfig';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import {
  buildOrderConfirmationMessage,
  buildOrderUpdateMessage,
  buildWhatsAppUrl,
  type OrderStatus,
  type OrderWhatsAppData,
} from '@/lib/whatsapp';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  customer: {
    name: string;
    phone: string;
    email?: string;
    consent?: boolean;
  };
  fulfilment: {
    type: string;
    address?: string;
    timeSlot?: string;
    notes?: string;
  };
  items: Array<{
    productId: string;
    name: string;
    nameHi?: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  whatsappSentManually?: boolean;
  whatsappSentAt?: Timestamp;
}

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

function AdminOrderDetail() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') ?? '';
  const { t, lang } = useI18n();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [nextStatus, setNextStatus] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    const fetchOrder = async () => {
      const docRef = doc(db, 'orders', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setOrder({
          id: docSnap.id,
          orderNumber: data.orderNumber,
          status: data.status,
          total: data.total,
          subtotal: data.subtotal,
          deliveryFee: data.deliveryFee,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
          customer: data.customer,
          fulfilment: data.fulfilment,
          items: data.items || [],
          whatsappSentManually: data.whatsappSentManually,
          whatsappSentAt: data.whatsappSentAt,
        });
        setNextStatus(data.status);
      }
      setLoading(false);
    };
    fetchOrder();
  }, [id]);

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
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status as OrderStatus] || 'bg-gray-100 text-gray-700'}`}>
        {t.admin.orders?.status?.[status as OrderStatus] || status}
      </span>
    );
  };

  const handleStatusUpdate = async () => {
    if (!order || !nextStatus || nextStatus === order.status) return;
    setUpdating(true);
    try {
      const docRef = doc(db, 'orders', id);
      await updateDoc(docRef, {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setOrder({ ...order, status: nextStatus });
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert(t.admin.orders?.errors?.updateFailed || 'Failed to update order. Check console for details.');
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkWhatsAppSent = async () => {
    if (!order) return;
    try {
      const docRef = doc(db, 'orders', id);
      await updateDoc(docRef, {
        whatsappSentManually: true,
        whatsappSentAt: serverTimestamp(),
      });
      setOrder({ ...order, whatsappSentManually: true });
    } catch (error) {
      console.error('Failed to mark WhatsApp as sent:', error);
    }
  };

  const toWhatsAppData = (order: Order): OrderWhatsAppData => {
    return {
      orderNumber: order.orderNumber,
      customerName: order.customer.name,
      customerPhone: order.customer.phone,
      items: order.items.map((item) => ({
        name: lang === 'hi' && item.nameHi ? item.nameHi : item.name,
        qty: item.quantity,
        unitPrice: item.unitPrice,
      })),
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      fulfilmentType: order.fulfilment.type as 'pickup' | 'delivery',
      address: order.fulfilment.address ?? null,
      date: format(order.createdAt.toDate(), 'yyyy-MM-dd'),
      timeSlot: order.fulfilment.timeSlot || '',
      status: order.status as OrderStatus,
      notes: order.fulfilment.notes ?? null,
    };
  };

  const handleCopyMessage = () => {
    if (!order) return;
    const data = toWhatsAppData(order);
    const message =
      order.status === 'pending'
        ? buildOrderConfirmationMessage(data, lang)
        : buildOrderUpdateMessage(data, lang);
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppSend = () => {
    if (!order) return;
    const data = toWhatsAppData(order);
    const message =
      order.status === 'pending'
        ? buildOrderConfirmationMessage(data, lang)
        : buildOrderUpdateMessage(data, lang);
    const url = buildWhatsAppUrl(data.customerPhone, message);
    window.open(url, '_blank');
    handleMarkWhatsAppSent();
  };

  const canWhatsApp = order?.customer.consent !== false;

  if (loading) {
    return (
      <main className="min-h-screen bg-paper text-ink">
        <div className="flex-1 flex items-center justify-center">
          <p className="font-body text-cocoa animate-pulse">{t.admin.common.loading}</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="min-h-screen bg-paper text-ink">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
          <Link href="/admin/orders" className="font-body text-sm text-saffron hover:underline">
            ← {t.admin.orders?.backToOrders || 'Back to orders'}
          </Link>
          <p className="font-body text-cocoa mt-8">{t.admin.common.notFound}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8">
        <Link href="/admin/orders" className="font-body text-sm text-saffron hover:underline">
          ← {t.admin.orders?.backToOrders || 'Back to orders'}
        </Link>

        <div className="flex items-center justify-between mt-4 mb-8">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">
              {order.orderNumber}
            </h1>
            <p className="font-body text-sm text-cocoa mt-1">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {order.whatsappSentManually && (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-leaf/10 text-leaf">
                {t.admin.orders?.whatsapp?.sentBadge || 'WhatsApp sent'}
              </span>
            )}
            {statusBadge(order.status)}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left column: customer, fulfilment, items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer */}
            <section className="bg-cream rounded-xl border border-cocoa/20 p-5">
              <h2 className="font-display text-lg font-semibold text-ink mb-4">
                {t.admin.orders?.detail?.customer || 'Customer'}
              </h2>
              <dl className="grid gap-3 font-body text-sm">
                <div className="flex justify-between">
                  <dt className="text-cocoa">{t.admin.orders?.detail?.name || 'Name'}</dt>
                  <dd className="text-ink font-medium">{order.customer.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-cocoa">{t.admin.orders?.detail?.phone || 'Phone'}</dt>
                  <dd className="text-ink font-medium">{order.customer.phone}</dd>
                </div>
                {order.customer.email && (
                  <div className="flex justify-between">
                    <dt className="text-cocoa">{t.admin.orders?.detail?.email || 'Email'}</dt>
                    <dd className="text-ink font-medium">{order.customer.email}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-cocoa">{t.admin.orders?.detail?.whatsappConsent || 'WhatsApp consent'}</dt>
                  <dd className="font-medium">
                    {order.customer.consent === false ? (
                      <span className="text-red-600">{t.common.no || 'No'}</span>
                    ) : (
                      <span className="text-leaf">{t.common.yes || 'Yes'}</span>
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Fulfilment */}
            <section className="bg-cream rounded-xl border border-cocoa/20 p-5">
              <h2 className="font-display text-lg font-semibold text-ink mb-4">
                {t.admin.orders?.detail?.fulfilment || 'Fulfilment'}
              </h2>
              <dl className="grid gap-3 font-body text-sm">
                <div className="flex justify-between">
                  <dt className="text-cocoa">{t.admin.orders?.detail?.type || 'Type'}</dt>
                  <dd className="text-ink font-medium capitalize">{order.fulfilment.type}</dd>
                </div>
                {order.fulfilment.address && (
                  <div className="flex justify-between">
                    <dt className="text-cocoa">{t.admin.orders?.detail?.address || 'Address'}</dt>
                    <dd className="text-ink font-medium text-right">{order.fulfilment.address}</dd>
                  </div>
                )}
                {order.fulfilment.timeSlot && (
                  <div className="flex justify-between">
                    <dt className="text-cocoa">{t.admin.orders?.detail?.timeSlot || 'Time slot'}</dt>
                    <dd className="text-ink font-medium">{order.fulfilment.timeSlot}</dd>
                  </div>
                )}
                {order.fulfilment.notes && (
                  <div className="flex justify-between">
                    <dt className="text-cocoa">{t.admin.orders?.detail?.notes || 'Notes'}</dt>
                    <dd className="text-ink font-medium text-right">{order.fulfilment.notes}</dd>
                  </div>
                )}
              </dl>
            </section>

            {/* Items */}
            <section className="bg-cream rounded-xl border border-cocoa/20 p-5">
              <h2 className="font-display text-lg font-semibold text-ink mb-4">
                {t.admin.orders?.detail?.items || 'Items'}
              </h2>
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between font-body text-sm">
                    <div>
                      <p className="text-ink font-medium">{lang === 'hi' && item.nameHi ? item.nameHi : item.name}</p>
                      <p className="text-xs text-cocoa mt-0.5">
                        {item.quantity} × {formatCurrency(item.unitPrice)}
                      </p>
                    </div>
                    <span className="text-ink font-medium">{formatCurrency(item.lineTotal)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-cocoa/10 mt-4 pt-4 space-y-2 font-body text-sm">
                <div className="flex justify-between text-cocoa">
                  <span>{t.admin.orders?.detail?.subtotal || 'Subtotal'}</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-cocoa">
                  <span>{t.admin.orders?.detail?.deliveryFee || 'Delivery fee'}</span>
                  <span>{formatCurrency(order.deliveryFee)}</span>
                </div>
                <div className="flex justify-between font-semibold text-ink">
                  <span>{t.admin.orders?.detail?.total || 'Total'}</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </section>
          </div>

          {/* Right column: actions */}
          <div className="space-y-6">
            {/* Status update */}
            <section className="bg-cream rounded-xl border border-cocoa/20 p-5">
              <h2 className="font-display text-lg font-semibold text-ink mb-4">
                {t.admin.orders?.detail?.updateStatus || 'Update status'}
              </h2>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron mb-3"
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {t.admin.orders?.status?.[status as OrderStatus] || status}
                  </option>
                ))}
              </select>
              <button
                onClick={handleStatusUpdate}
                disabled={updating || nextStatus === order.status}
                className="w-full px-4 py-2 bg-saffron text-paper font-body text-sm font-medium rounded-lg hover:bg-saffron/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updating ? t.admin.common.saving : t.admin.orders?.detail?.saveStatus || 'Save status'}
              </button>
            </section>

            {/* WhatsApp actions */}
            <section className="bg-cream rounded-xl border border-cocoa/20 p-5">
              <h2 className="font-display text-lg font-semibold text-ink mb-4">
                {t.admin.orders?.whatsapp?.title || 'WhatsApp update'}
              </h2>
              {!canWhatsApp ? (
                <p className="font-body text-sm text-cocoa mb-3">
                  {t.admin.orders?.whatsapp?.noConsent || 'Customer did not consent to WhatsApp messages.'}
                </p>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={handleWhatsAppSend}
                    className="w-full px-4 py-2 bg-leaf text-paper font-body text-sm font-medium rounded-lg hover:bg-leaf/90 transition-colors"
                  >
                    {t.admin.orders?.whatsapp?.sendButton || 'Send on WhatsApp'}
                  </button>
                  <button
                    onClick={handleCopyMessage}
                    className="w-full px-4 py-2 border border-cocoa/20 text-ink font-body text-sm font-medium rounded-lg hover:bg-ink/5 transition-colors"
                  >
                    {copied
                      ? t.admin.orders?.whatsapp?.copied || 'Copied!'
                      : t.admin.orders?.whatsapp?.copyButton || 'Copy message'}
                  </button>
                  {order.whatsappSentManually && order.whatsappSentAt && (
                    <p className="font-body text-xs text-cocoa">
                      {t.admin.orders?.whatsapp?.sentAt || 'Last sent'}: {formatDate(order.whatsappSentAt)}
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AdminOrderDetailPage() {
  return (
    <Suspense fallback={null}>
      <AdminOrderDetail />
    </Suspense>
  );
}
