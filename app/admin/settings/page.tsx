'use client';

import React, { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  onSnapshot,
  where,
  doc,
  updateDoc,
} from 'firebase/firestore';

interface SettingsState {
  restaurantName: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  deliveryFee: number;
  fulfillmentType: 'pickup' | 'delivery' | 'both';
  instagram: string;
  facebook: string;
  twitter: string;
  whatsappNumber: string;
  businessHours: string;
  returnPolicy: string;
}

const emptySettings: Partial<SettingsState> = {};
void emptySettings;

export default function AdminSettingsPage() {
  const { t } = useI18n();
  const [settings, setSettings] = useState<SettingsState>({
    restaurantName: '',
    currency: 'INR',
    currencySymbol: '₹',
    taxRate: 5,
    deliveryFee: 50,
    fulfillmentType: 'pickup',
    instagram: '',
    facebook: '',
    twitter: '',
    whatsappNumber: '',
    businessHours: '9:00 AM - 9:00 PM',
    returnPolicy: '30 days',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, 'settings'), where('key', 'in', [
        'restaurantName', 'currency', 'currencySymbol', 'taxRate', 'deliveryFee',
        'fulfillmentType', 'instagram', 'facebook', 'twitter', 'whatsappNumber',
        'businessHours', 'returnPolicy'
      ])),
      (snap) => {
        const data: Record<string, unknown> = {};
        snap.forEach((doc) => {
          data[doc.id] = doc.data().value;
        });

        const defaultValues: SettingsState = {
          restaurantName: 'Luxury Bites',
          currency: 'INR',
          currencySymbol: '₹',
          taxRate: 5,
          deliveryFee: 50,
          fulfillmentType: 'pickup',
          instagram: '',
          facebook: '',
          twitter: '',
          whatsappNumber: '',
          businessHours: '9:00 AM - 9:00 PM',
          returnPolicy: '30 days',
        };

        const newSettings = { ...settings };
        Object.keys(defaultValues).forEach((k) => {
          const key = k as keyof SettingsState;
          const val = data[key] as string | number | boolean | undefined;
          if (val !== undefined) {
            (newSettings[key] as string | number | boolean) = val;
          } else {
             (newSettings[key] as string | number | boolean) = defaultValues[key];
          }
        });

        setSettings(newSettings);
        setLoading(false);
      }
    );

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates: Record<string, string | number | boolean> = {
        restaurantName: settings.restaurantName,
        currency: settings.currency,
        currencySymbol: settings.currencySymbol,
        taxRate: settings.taxRate,
        deliveryFee: settings.deliveryFee,
        fulfillmentType: settings.fulfillmentType,
        instagram: settings.instagram,
        facebook: settings.facebook,
        twitter: settings.twitter,
        whatsappNumber: settings.whatsappNumber,
        businessHours: settings.businessHours,
        returnPolicy: settings.returnPolicy,
      };

      for (const [key, value] of Object.entries(updates)) {
        const docRef = doc(db, 'settings', key);
        await updateDoc(docRef, { value, updatedAt: new Date() });
      }
      setSaving(false);
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert(t.admin.settings?.errors?.saveFailed || 'Failed to save settings.');
      setSaving(false);
    }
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
          {t.admin.nav.settings}
        </h1>

        <div className="grid gap-6 mb-8">
          {/* Basic Settings */}
          <section className="bg-cream rounded-xl border border-cocoa/20 p-6">
            <h2 className="font-display text-lg font-semibold text-ink mb-4">
              {t.admin.settings?.basic || 'Basic settings'}
            </h2>
            <form className="grid gap-4">
              <div className="md:grid-cols-2">
                <div>
                  <label className="block font-body text-xs text-cocoa mb-1">
                    {t.admin.settings?.restaurantName || 'Restaurant name'}
                  </label>
                  <input
                    type="text"
                    value={settings.restaurantName}
                    onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                    className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs text-cocoa mb-1">
                    {t.admin.settings?.currency || 'Currency'}
                  </label>
                  <input
                    type="text"
                    value={settings.currency}
                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                    className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
              </div>
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.settings?.currencySymbol || 'Currency symbol'}
                </label>
                <input
                  type="text"
                  value={settings.currencySymbol}
                  onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
              <div className="md:grid-cols-2">
                <div>
                  <label className="block font-body text-xs text-cocoa mb-1">
                    {t.admin.settings?.taxRate || 'Tax rate (%)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={settings.taxRate}
                    onChange={(e) =>
                      setSettings({ ...settings, taxRate: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
                <div>
                  <label className="block font-body text-xs text-cocoa mb-1">
                    {t.admin.settings?.deliveryFee || 'Delivery fee (₹)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.deliveryFee}
                    onChange={(e) =>
                      setSettings({ ...settings, deliveryFee: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
              </div>
              <div className="md:grid-cols-2">
                <div>
                  <label className="block font-body text-xs text-cocoa mb-1">
                    {t.admin.settings?.fulfillmentType || 'Fulfilment type'}
                  </label>
                  <select
                    value={settings.fulfillmentType}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        fulfillmentType: e.target.value as 'pickup' | 'delivery' | 'both',
                      })
                    }
                    className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                  >
                    <option value="pickup">{t.admin.settings?.fulfillment?.pickup || 'Pickup'}</option>
                    <option value="delivery">{t.admin.settings?.fulfillment?.delivery || 'Delivery'}</option>
                    <option value="both">{t.admin.settings?.fulfillment?.both || 'Both'}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-body text-xs text-cocoa mb-1">
                    {t.admin.settings?.businessHours || 'Business hours'}
                  </label>
                  <input
                    type="text"
                    value={settings.businessHours}
                    onChange={(e) =>
                      setSettings({ ...settings, businessHours: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
              </div>
            </form>
          </section>

          {/* Social Media Settings */}
          <section className="bg-cream rounded-xl border border-cocoa/20 p-6">
            <h2 className="font-display text-lg font-semibold text-ink mb-4">
              {t.admin.settings?.socialMedia || 'Social media'}
            </h2>
            <form className="grid gap-4">
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.settings?.instagram || 'Instagram'}
                </label>
                <input
                  type="text"
                  value={settings.instagram}
                  onChange={(e) =>
                    setSettings({ ...settings, instagram: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
                <p className="font-body text-xs text-cocoa">
                  {t.admin.settings?.instagramUrl || 'Profile URL (without @)'}
                </p>
              </div>
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.settings?.facebook || 'Facebook'}
                </label>
                <input
                  type="text"
                  value={settings.facebook}
                  onChange={(e) =>
                    setSettings({ ...settings, facebook: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
                <p className="font-body text-xs text-cocoa">
                  {t.admin.settings?.facebookUrl || 'Page URL'}
                </p>
              </div>
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.settings?.twitter || 'Twitter'}
                </label>
                <input
                  type="text"
                  value={settings.twitter}
                  onChange={(e) =>
                    setSettings({ ...settings, twitter: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
                <p className="font-body text-xs text-cocoa">
                  {t.admin.settings?.twitterUrl || 'Handle (without @)'}
                </p>
              </div>
            </form>
          </section>

          {/* WhatsApp Settings */}
          <section className="bg-cream rounded-xl border border-cocoa/20 p-6">
            <h2 className="font-display text-lg font-semibold text-ink mb-4">
              {t.admin.settings?.whatsapp || 'WhatsApp'}
            </h2>
            <form className="grid gap-4">
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.settings?.whatsappNumber || 'WhatsApp number'}
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
                <p className="font-body text-xs text-cocoa">
                  {t.admin.settings?.phoneFormat || 'E.164 format (+91 XXXXXXXXXX)'}
                </p>
              </div>
            </form>
          </section>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-saffron text-paper font-body text-sm font-medium rounded-lg hover:bg-saffron/90 transition-colors disabled:opacity-50"
          >
            {saving ? t.admin.common.saving : t.admin.common.save}
          </button>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2 border border-cocoa/20 text-ink font-body text-sm font-medium rounded-lg hover:bg-ink/5 transition-colors"
          >
            {t.admin.common.cancel}
          </button>
        </div>
      </div>
    </main>
  );
}