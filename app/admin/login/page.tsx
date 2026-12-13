'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { siteConfig } from '@/lib/siteConfig';
import { useI18n } from '@/lib/i18n';

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      const redirect = searchParams.get('redirect') || '/admin/overview';
      router.push(redirect);
      router.refresh();
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password') {
        setError(t.admin.login.invalidCredentials);
      } else if (code === 'auth/invalid-credential') {
        setError(t.admin.login.invalidCredentials);
      } else {
        setError(t.admin.login.error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md bg-paper rounded-xl border border-cocoa/20 p-8">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-semibold text-ink mb-2">
            {siteConfig.cafe.name}
          </h1>
          <p className="font-body text-cocoa">{t.admin.login.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div
              className="bg-saffron/10 border border-saffron/30 text-saffron/90 rounded-lg p-3 text-sm font-body"
              role="alert"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block font-body text-sm text-ink mb-1.5"
            >
              {t.admin.login.email}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-cream border border-cocoa/20 rounded-lg text-ink placeholder-cocoa/40 focus:outline-none focus:ring-2 focus:ring-saffron focus:border-transparent font-body"
              placeholder="owner@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block font-body text-sm text-ink mb-1.5"
            >
              {t.admin.login.password}
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 bg-cream border border-cocoa/20 rounded-lg text-ink placeholder-cocoa/40 focus:outline-none focus:ring-2 focus:ring-saffron focus:border-transparent font-body"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-saffron text-paper font-body font-medium rounded-lg hover:bg-saffron/90 focus:outline-none focus:ring-2 focus:ring-saffron focus:ring-offset-2 focus:ring-offset-paper disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? t.admin.login.signingIn : t.admin.login.signIn}
          </button>
        </form>

        <p className="mt-6 text-center font-body text-sm text-cocoa">
          {t.admin.login.backToSite}{' '}
          <Link
            href="/"
            className="text-saffron hover:underline font-medium"
          >
            {t.admin.login.backToSiteLink}
          </Link>
        </p>
      </div>
    </div>
  );
}