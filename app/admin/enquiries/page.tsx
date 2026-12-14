'use client';

import React, { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import { format } from 'date-fns';

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt: Timestamp;
  whatsappSentManually?: boolean;
  whatsappSentAt?: Timestamp;
}

export default function AdminEnquiriesPage() {
  const { t, lang } = useI18n();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, 'enquiries'), orderBy('createdAt', 'desc')),
      (snap) => {
        const enquiriesData: Enquiry[] = [];
        snap.forEach((doc) => {
          const data = doc.data();
          enquiriesData.push({
            id: doc.id,
            name: data.name,
            email: data.email,
            phone: data.phone,
            subject: data.subject,
            message: data.message,
            status: data.status,
            createdAt: data.createdAt,
            whatsappSentManually: data.whatsappSentManually,
            whatsappSentAt: data.whatsappSentAt,
          });
        });
        setEnquiries(enquiriesData);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const formatDate = (ts: Timestamp) => {
    return format(ts.toDate(), lang === 'hi' ? 'dd MMM yyyy, HH:mm' : 'MMM dd, yyyy HH:mm');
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
          {t.admin.nav.enquiries}
        </h1>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-ink/5">
              <tr>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.enquiries?.table?.name || 'Name'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.enquiries?.table?.email || 'Email'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.enquiries?.table?.phone || 'Phone'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.enquiries?.table?.subject || 'Subject'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.enquiries?.table?.status || 'Status'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.enquiries?.table?.date || 'Date'}
                </th>
                <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                  {t.admin.common.actions || 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa/10">
              {enquiries.map((enquiry) => (
                <tr key={enquiry.id} className="hover:bg-saffron/5 transition-colors">
                  <td className="px-4 py-3 font-body text-sm text-ink">
                    {enquiry.name}
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-cocoa">
                    {enquiry.email}
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-cocoa">
                    {enquiry.phone}
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-ink font-medium">
                    {enquiry.subject}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 text-xs font-medium rounded-full ${
                      enquiry.status === 'new'
                        ? 'bg-saffron/10 text-saffron'
                        : enquiry.status === 'read'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                    }">
                      {enquiry.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-cocoa">
                    {formatDate(enquiry.createdAt)}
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
              {enquiries.length === 0 ? (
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