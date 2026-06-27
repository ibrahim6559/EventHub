import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { Settings as SettingsIcon, Sun, Moon, Bell, Lock, Trash2, ShieldAlert, Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Settings = () => {
  const { user, updatePassword, deleteAccount } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { addToast } = useNotifications();
  const navigate = useNavigate();

  // Temporary local states for save flow
  const [tempDarkMode, setTempDarkMode] = useState(darkMode);
  
  const [emailNotif, setEmailNotif] = useState(() => {
    const saved = localStorage.getItem('eh_pref_email_notif');
    return saved ? JSON.parse(saved) : true;
  });
  const [browserNotif, setBrowserNotif] = useState(() => {
    const saved = localStorage.getItem('eh_pref_browser_notif');
    return saved ? JSON.parse(saved) : true;
  });

  const [tempEmailNotif, setTempEmailNotif] = useState(emailNotif);
  const [tempBrowserNotif, setTempBrowserNotif] = useState(browserNotif);

  // Keep temp dark mode in sync with global navbar toggles
  useEffect(() => {
    setTempDarkMode(darkMode);
  }, [darkMode]);

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleToggleEmail = () => {
    setTempEmailNotif(prev => !prev);
  };

  const handleToggleBrowser = () => {
    setTempBrowserNotif(prev => !prev);
  };

  const handleSaveAppearance = () => {
    if (tempDarkMode !== darkMode) {
      toggleDarkMode();
    }
    addToast('Görünüm ayarları başarıyla kaydedildi!', 'success');
  };

  const handleSaveNotifications = () => {
    setEmailNotif(tempEmailNotif);
    setBrowserNotif(tempBrowserNotif);
    localStorage.setItem('eh_pref_email_notif', JSON.stringify(tempEmailNotif));
    localStorage.setItem('eh_pref_browser_notif', JSON.stringify(tempBrowserNotif));
    addToast('Bildirim ayarları başarıyla kaydedildi!', 'success');
  };

  const validatePassword = (pass) => {
    if (pass.length < 8) return { valid: false, message: 'Şifre en az 8 karakter olmalıdır!' };
    if (!/[a-z]/.test(pass)) return { valid: false, message: 'Şifre en az bir küçük harf içermelidir!' };
    if (!/[A-Z]/.test(pass)) return { valid: false, message: 'Şifre en az bir büyük harf içermelidir!' };
    if (!/\d/.test(pass)) return { valid: false, message: 'Şifre en az bir rakam içermelidir!' };
    if (!/[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\';\/~`]/.test(pass)) return { valid: false, message: 'Şifre en az bir özel karakter veya noktalama işareti içermelidir!' };
    return { valid: true };
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      addToast('Lütfen şifre formundaki tüm alanları doldurun.', 'error');
      return;
    }

    const passCheck = validatePassword(newPassword);
    if (!passCheck.valid) {
      addToast(passCheck.message, 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      addToast('Yeni şifreler uyuşmuyor!', 'error');
      return;
    }

    const res = await updatePassword(currentPassword, newPassword);
    if (res.success) {
      addToast('Şifreniz başarıyla güncellendi!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      addToast(res.message, 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    const res = await deleteAccount();
    if (res.success) {
      addToast('Hesabınız kalıcı olarak silindi. Hoşça kalın!', 'info');
      setShowDeleteModal(false);
      navigate('/auth');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Page Title */}
      <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
        <div className="p-3 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 rounded-2xl">
          <SettingsIcon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-display text-slate-900 dark:text-white tracking-tight">
            Hesap Ayarları
          </h1>
          <p className="text-xs text-slate-450 dark:text-slate-550 font-semibold mt-0.5">
            Tema, bildirim tercihleri, şifre güncelleme ve hesap yönetimi.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Side: Category links (Simulated scroll links) */}
        <div className="md:col-span-1 space-y-2">
          <div className="p-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 flex flex-row md:flex-col gap-1 overflow-x-auto scrollbar-none">
            <a href="#appearance" className="flex items-center gap-2.5 px-4 py-3 text-xs font-bold rounded-xl bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 flex-shrink-0">
              <Sun className="w-4 h-4" /> Görünüm & Tema
            </a>
            <a href="#notifications" className="flex items-center gap-2.5 px-4 py-3 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 flex-shrink-0">
              <Bell className="w-4 h-4" /> Bildirim Ayarları
            </a>
            <a href="#password" className="flex items-center gap-2.5 px-4 py-3 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 flex-shrink-0">
              <Lock className="w-4 h-4" /> Şifre Güncelleme
            </a>
            <a href="#danger" className="flex items-center gap-2.5 px-4 py-3 text-xs font-bold rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/10 flex-shrink-0">
              <Trash2 className="w-4 h-4" /> Tehlikeli Bölge
            </a>
          </div>
        </div>

        {/* Right Side: Options Forms */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Section 1: Appearance */}
          <section id="appearance" className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-6 scroll-mt-24">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sun className="w-5 h-5 text-violet-500" />
              Görünüm & Tema
            </h2>
            <div className="border-t border-slate-100 dark:border-slate-800/60" />
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Koyu Tema (Dark Mode)</h3>
                <p className="text-xs text-slate-450 dark:text-slate-500">Uygulamanın renk temasını koyu moda geçirin.</p>
              </div>
              <button
                onClick={() => setTempDarkMode(prev => !prev)}
                className={`relative w-12 h-6.5 rounded-full transition-colors duration-300 focus:outline-none ${
                  tempDarkMode ? 'bg-violet-600' : 'bg-slate-200'
                }`}
              >
                <div
                  className={`absolute top-0.75 w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center transition-all duration-300 ${
                    tempDarkMode ? 'left-6.25' : 'left-0.75'
                  }`}
                >
                  {tempDarkMode ? <Moon className="w-3 h-3 text-violet-600" /> : <Sun className="w-3 h-3 text-amber-500" />}
                </div>
              </button>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800/60">
              <button
                onClick={handleSaveAppearance}
                className="px-5 py-2 bg-violet-600 hover:bg-violet-705 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Görünümü Kaydet
              </button>
            </div>
          </section>

          {/* Section 2: Notifications */}
          <section id="notifications" className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-6 scroll-mt-24">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-violet-500" />
              Bildirim Ayarları
            </h2>
            <div className="border-t border-slate-100 dark:border-slate-800/60" />
            
            <div className="space-y-4">
              {/* E-mail notifications */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">E-posta Bildirimleri</h3>
                  <p className="text-xs text-slate-450 dark:text-slate-500 font-light">Katıldığınız etkinliklerdeki güncellemeleri mail ile alın.</p>
                </div>
                <button
                  onClick={handleToggleEmail}
                  className={`relative w-12 h-6.5 rounded-full transition-colors duration-350 focus:outline-none ${
                    tempEmailNotif ? 'bg-violet-600' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`absolute top-0.75 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-350 ${
                      tempEmailNotif ? 'left-6.25' : 'left-0.75'
                    }`}
                  />
                </button>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800/40" />

              {/* Browser notifications */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">Tarayıcı Bildirimleri</h3>
                  <p className="text-xs text-slate-450 dark:text-slate-500 font-light">Anlık bildirim pop-up'ları gösterilmesine izin verin.</p>
                </div>
                <button
                  onClick={handleToggleBrowser}
                  className={`relative w-12 h-6.5 rounded-full transition-colors duration-350 focus:outline-none ${
                    tempBrowserNotif ? 'bg-violet-600' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`absolute top-0.75 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-350 ${
                      tempBrowserNotif ? 'left-6.25' : 'left-0.75'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800/60">
              <button
                onClick={handleSaveNotifications}
                className="px-5 py-2 bg-violet-600 hover:bg-violet-705 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Bildirimleri Kaydet
              </button>
            </div>
          </section>

          {/* Section 3: Password Update */}
          <section id="password" className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-6 scroll-mt-24">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Lock className="w-5 h-5 text-violet-500" />
              Şifre Güncelleme
            </h2>
            <div className="border-t border-slate-100 dark:border-slate-800/60" />

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Mevcut Şifre</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Yeni Şifre</label>
                <input
                  type="password"
                  required
                  placeholder="En az 8 hane, Büyük/Küçük, Rakam, Özel Karakter"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Yeni Şifre Tekrar</label>
                <input
                  type="password"
                  required
                  placeholder="En az 8 hane, Büyük/Küçük, Rakam, Özel Karakter"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Şifreyi Güncelle
                </button>
              </div>
            </form>
          </section>

          {/* Section 4: Danger Zone */}
          <section id="danger" className="bg-red-50/20 dark:bg-rose-950/5 p-6 rounded-3xl border border-rose-200/50 dark:border-rose-900/40 shadow-sm space-y-6 scroll-mt-24">
            <h2 className="text-base font-bold text-rose-600 dark:text-rose-455 flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              Tehlikeli Bölge
            </h2>
            <div className="border-t border-rose-100 dark:border-rose-950/40" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Hesabımı Kalıcı Olarak Sil</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-light">Tüm verileriniz ve oluşturduğunuz etkinlikler geri alınamaz şekilde silinecektir.</p>
              </div>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-750 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-rose-600/10 active:scale-[0.98] flex-shrink-0"
              >
                Hesabı Sil
              </button>
            </div>
          </section>

        </div>

      </div>

      {/* Delete Confirmation Modal (Framer Motion Overlay) */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 z-10"
            >
              <div className="flex gap-3 text-rose-500">
                <ShieldAlert className="w-10 h-10 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Hesabınızı silmek istediğinize emin misiniz?</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    Bu işlem geri alınamaz. EventHub üzerindeki tüm etkinlik katılım kayıtlarınız ve profil bilgileriniz silinecektir.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-655 dark:text-slate-350 text-xs font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850"
                >
                  Vazgeç
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-750 text-white text-xs font-semibold rounded-xl"
                >
                  Evet, Hesabımı Sil
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Settings;
