import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
      
      {/* Animated Icon & 404 */}
      <div className="relative">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
          className="mx-auto w-24 h-24 rounded-3xl bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400 flex items-center justify-center"
        >
          <HelpCircle className="w-12 h-12" />
        </motion.div>
        <div className="absolute -bottom-2 -right-2 bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
          Hata
        </div>
      </div>

      <div className="space-y-2">
        <h1 className="text-6xl sm:text-8xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-violet-650 to-indigo-650 dark:from-violet-400 dark:to-indigo-400 leading-none">
          404
        </h1>
        <h2 className="text-xl sm:text-2xl font-black font-display text-slate-800 dark:text-white mt-4">
          Sayfa Bulunamadı
        </h2>
        <p className="text-xs sm:text-sm text-slate-450 dark:text-slate-500 max-w-sm mx-auto leading-relaxed">
          Aradığınız sayfa kaldırılmış, adı değiştirilmiş veya geçici olarak kullanım dışı bırakılmış olabilir.
        </p>
      </div>

      {/* Action button */}
      <Link
        to="/"
        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-650 hover:from-violet-750 hover:to-indigo-750 text-white text-sm font-semibold rounded-2xl shadow-md transition-all active:scale-[0.98]"
      >
        <ArrowLeft className="w-4 h-4" />
        Ana Sayfaya Geri Dön
      </Link>

    </div>
  );
};

export default NotFound;
