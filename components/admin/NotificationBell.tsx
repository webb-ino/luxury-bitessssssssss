'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useI18n } from '@/lib/i18n';
import { db } from '@/lib/firebase';
import { collection, getDocs, orderBy, limit, query, updateDoc, doc, writeBatch } from 'firebase/firestore';

interface Notification {
  id: string;
  type: 'order' | 'enquiry' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: number;
  data?: Record<string, unknown>;
}

export function NotificationBell() {
  const { t, lang } = useI18n();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(true);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'notifications'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Notification[];
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.read).length);
    } catch {
      // Silently fail - notifications are non-critical
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    if (unreadCount > 0 && !muted && !loading) {
      if (!audioRef.current) {
        audioRef.current = new Audio('/sounds/notification.mp3');
        audioRef.current.volume = 0.5;
      }
      audioRef.current.play().catch(() => {
        // Ignore autoplay policy errors
      });
    }
  }, [unreadCount, muted, loading]);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, read: true } : n))
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {
      // Silently fail
    }
  };

  const markAllAsRead = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'notifications'));
      const batch = writeBatch(db);
      snapshot.docs.forEach(doc => {
        batch.update(doc.ref, { read: true });
      });
      await batch.commit();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Silently fail
    }
  };

  const toggleMute = () => setMuted(prev => !prev);

  if (loading) {
    return (
      <button
        className="relative p-2 text-cocoa hover:text-ink transition-colors"
        aria-label={t.admin.common.loading}
        disabled
      >
        <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-cocoa hover:text-ink transition-colors"
        aria-label={`${unreadCount} ${t.admin.notifications.unreadCount}`}
        aria-expanded={isOpen}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-saffron text-paper text-xs font-bold rounded-full flex items-center justify-center animate-bounce">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} aria-hidden="true" />
      )}

      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-paper border border-cocoa/20 rounded-xl shadow-lg z-50 overflow-hidden"
          onClick={e => e.stopPropagation()}
          role="dialog"
          aria-label={t.admin.notifications.title}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-cocoa/20">
            <h3 className="font-display text-lg font-semibold text-ink">
              {t.admin.notifications.title}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleMute}
                className={`p-1.5 rounded-lg text-sm font-body transition-colors ${
                  muted ? 'bg-saffron/10 text-saffron' : 'text-cocoa hover:bg-cocoa/10'
                }`}
                aria-pressed={muted}
                aria-label={muted ? t.admin.notifications.unmute : t.admin.notifications.mute}
              >
                {muted ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                )}
              </button>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="px-2 py-1 text-xs font-body text-saffron hover:underline"
                >
                  {t.admin.notifications.markAllRead}
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-cocoa font-body">
                {t.admin.notifications.empty}
              </div>
            ) : (
              <ul className="divide-y divide-cocoa/10">
                {notifications.map(notification => (
                  <li
                    key={notification.id}
                    className={`px-4 py-3 transition-colors ${
                      !notification.read ? 'bg-saffron/5' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-2 h-2 mt-2 flex-shrink-0 rounded-full ${
                          !notification.read ? 'bg-saffron' : 'transparent'
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className={`font-body text-sm ${
                          !notification.read ? 'font-semibold text-ink' : 'text-cocoa'
                        }`}>
                          {notification.title}
                        </p>
                        <p className="font-body text-xs text-cocoa mt-0.5 line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="font-body text-xs text-cocoa/60 mt-1">
                          {new Date(notification.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="p-1 text-cocoa/50 hover:text-saffron transition-colors"
                          aria-label={t.admin.notifications.markRead}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="px-4 py-3 border-t border-cocoa/20">
            <a
              href="/admin/notifications"
              className="block text-center text-sm font-body text-saffron hover:underline"
            >
              {t.admin.notifications.viewAll}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}