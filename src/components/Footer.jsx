import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="w-full bg-white dark:bg-slate-950 border-t border-slate-200/50 dark:border-slate-800/50 transition-colors duration-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2 font-display font-extrabold text-2xl tracking-tight bg-gradient-to-r from-violet-600 to-indigo-650 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent">
              <Calendar className="w-6 h-6 text-violet-600 dark:text-violet-400" />
              <span>EventHub</span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed font-light">
              Şehrinizdeki tüm kültürel, sanatsal, teknolojik ve sportif etkinlikleri keşfedin, kendinizinkileri oluşturun ve benzer ilgi alanlarına sahip insanlarla buluşun.
            </p>
            <div className="flex items-center gap-4 text-slate-450 dark:text-slate-500 pt-2">
              {/* Twitter SVG */}
              <a href="#" className="hover:text-violet-650 dark:hover:text-violet-400 transition-colors" aria-label="Twitter">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              {/* Instagram SVG */}
              <a href="#" className="hover:text-violet-650 dark:hover:text-violet-400 transition-colors" aria-label="Instagram">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>
                </svg>
              </a>
              {/* Github SVG */}
              <a href="#" className="hover:text-violet-650 dark:hover:text-violet-400 transition-colors" aria-label="Github">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/>
                  <path d="M9 18c-4.51 2-5-2-7-2"/>
                </svg>
              </a>
              {/* Mail Icon */}
              <a href="mailto:destek@eventhub.com" className="hover:text-violet-650 dark:hover:text-violet-400 transition-colors" aria-label="E-posta">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white tracking-wider uppercase">
              Hızlı Bağlantılar
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link to="/" className="text-sm text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-450 transition-colors">
                  Ana Sayfa
                </Link>
              </li>
              <li>
                <Link to="/create-event" className="text-sm text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-450 transition-colors">
                  Etkinlik Oluştur
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-sm text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-450 transition-colors">
                  Profilim
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white tracking-wider uppercase">
              Kategoriler
            </h3>
            <ul className="mt-4 space-y-2">
              {['Teknoloji', 'Müzik', 'Sanat', 'Spor', 'Eğitim', 'İş'].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/?category=${cat}`}
                    className="text-sm text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-450 transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Area */}
        <div className="mt-12 pt-6 border-t border-slate-100 dark:border-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            &copy; {new Date().getFullYear()} EventHub. Tüm hakları saklıdır.
          </p>
          <div className="flex gap-6 text-xs text-slate-400 dark:text-slate-500">
            <a href="#" className="hover:underline">Gizlilik Politikası</a>
            <a href="#" className="hover:underline">Kullanım Koşulları</a>
            <a href="#" className="hover:underline">Çerez Tercihleri</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
