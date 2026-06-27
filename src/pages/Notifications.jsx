import React from 'react';
import { useNotifications } from '../context/NotificationContext';
import { Bell, Calendar, MessageSquare, CheckCircle, Trash2, Eye, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Notifications = () => {
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearNotifications,
  } = useNotifications();

  const getIcon = (type) => {
    switch (type) {
      case 'event':
        return (
          <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400">
            <Calendar className="w-5 h-5" />
          </div>
        );
      case 'approval':
        return (
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
        );
      case 'message':
      default:
        return (
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400">
            <MessageSquare className="w-5 h-5" />
          </div>
        );
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 rounded-2xl">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black font-display text-slate-900 dark:text-white tracking-tight">
              Bildirimler
            </h1>
            <p className="text-xs text-slate-450 dark:text-slate-500 font-semibold mt-0.5">
              Etkinlikleriniz, onaylarınız ve mesajlarınız hakkındaki güncellemeler.
            </p>
          </div>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-655 dark:text-slate-350 transition-colors flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              Tümünü Okundu İşaretle
            </button>
            <button
              onClick={clearNotifications}
              className="p-2 border border-rose-200 hover:bg-rose-50 hover:border-rose-350 rounded-xl text-rose-500 dark:border-rose-950 dark:hover:bg-rose-950/20 dark:text-rose-400 transition-colors"
              title="Tümünü Sil"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-3">
          <div className="mx-auto w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-400">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Hiç bildiriminiz yok</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">Yeni güncellemeler olduğunda bu alanda listelenecektir.</p>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60">
          <AnimatePresence initial={false}>
            {notifications.map((notif) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className={`p-5 flex items-start gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors relative group ${
                  !notif.isRead ? 'bg-violet-50/20 dark:bg-violet-950/5' : ''
                }`}
              >
                {/* Unread indicator dot */}
                {!notif.isRead && (
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2">
                    <Circle className="w-2.5 h-2.5 fill-violet-600 text-violet-600 dark:fill-violet-400 dark:text-violet-400 animate-pulse" />
                  </div>
                )}

                {/* Left Icon */}
                <div className="flex-shrink-0">
                  {getIcon(notif.type)}
                </div>

                {/* Content */}
                <div className="flex-grow space-y-1 pr-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className={`text-sm font-bold text-slate-900 dark:text-white ${!notif.isRead ? 'font-black text-violet-900 dark:text-violet-300' : ''}`}>
                      {notif.title}
                    </h3>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                      {formatTime(notif.date)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-light">
                    {notif.content}
                  </p>
                </div>

                {/* Inline Actions (Read & Delete) */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!notif.isRead && (
                    <button
                      onClick={() => markAsRead(notif.id)}
                      className="p-1.5 hover:bg-violet-50 dark:hover:bg-violet-950 text-violet-600 dark:text-violet-400 rounded-lg"
                      title="Okundu İşaretle"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(notif.id)}
                    className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-500 rounded-lg"
                    title="Bildirimi Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

    </div>
  );
};

export default Notifications;
