import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, Calendar, AlertCircle, Check, ArrowLeft } from 'lucide-react';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email');
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const { resetPasswordExternal, verifyResetToken } = useAuth();
  const { addToast } = useNotifications();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLinkValid, setIsLinkValid] = useState(null);

  React.useEffect(() => {
    if (email && token) {
      verifyResetToken(email, token).then(valid => {
        setIsLinkValid(valid);
      });
    } else {
      setIsLinkValid(false);
    }
  }, [email, token, verifyResetToken]);

  const validatePassword = (pass) => {
    if (pass.length < 8) return { valid: false, message: 'Şifre en az 8 karakter olmalıdır!' };
    if (!/[a-z]/.test(pass)) return { valid: false, message: 'Şifre en az bir küçük harf içermelidir!' };
    if (!/[A-Z]/.test(pass)) return { valid: false, message: 'Şifre en az bir büyük harf içermelidir!' };
    if (!/\d/.test(pass)) return { valid: false, message: 'Şifre en az bir rakam içermelidir!' };
    if (!/[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\';\/~`]/.test(pass)) return { valid: false, message: 'Şifre en az bir özel karakter veya noktalama işareti içermelidir!' };
    return { valid: true };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !token) {
      addToast('E-posta veya güvenlik anahtarı eksik!', 'error');
      return;
    }

    if (!newPassword || !confirmPassword) {
      addToast('Lütfen tüm alanları doldurun.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      addToast('Şifreler uyuşmuyor!', 'error');
      return;
    }

    const passCheck = validatePassword(newPassword);
    if (!passCheck.valid) {
      addToast(passCheck.message, 'error');
      return;
    }

    const res = await resetPasswordExternal(email, newPassword, token);
    if (res.success) {
      addToast('Şifreniz başarıyla güncellendi! Yeni şifrenizle giriş yapabilirsiniz.', 'success');
      navigate('/auth', { replace: true });
    } else {
      addToast(res.message || 'Şifre güncellenirken bir hata oluştu.', 'error');
    }
  };

  if (isLinkValid === null) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-tr from-slate-50 via-violet-50/20 to-indigo-50/20 dark:from-slate-950 dark:via-violet-950/5 dark:to-indigo-950/5">
        <div className="text-center font-semibold text-slate-550 dark:text-slate-400">Bağlantı doğrulanıyor...</div>
      </div>
    );
  }

  if (isLinkValid === false) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-tr from-slate-50 via-violet-50/20 to-indigo-50/20 dark:from-slate-950 dark:via-violet-950/5 dark:to-indigo-950/5">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl shadow-2xl p-8 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 mb-2">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Geçersiz veya Süresi Dolan Bağlantı</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Bu şifre sıfırlama bağlantısı geçersiz, süresi dolmuş veya zaten kullanılmış. Lütfen giriş sayfasından tekrar yeni bir sıfırlama bağlantısı talep edin.
          </p>
          <button
            onClick={() => navigate('/auth')}
            className="w-full py-3 px-4 text-sm font-semibold rounded-xl text-white bg-violet-600 hover:bg-violet-700 transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Şifre Yenileme Talebi Oluştur
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-tr from-slate-50 via-violet-50/20 to-indigo-50/20 dark:from-slate-950 dark:via-violet-950/5 dark:to-indigo-950/5">
      <div className="w-full max-w-lg rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl shadow-2xl p-8 sm:p-10">
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Calendar className="w-6 h-6 text-violet-650 dark:text-violet-400" />
            <span className="font-display font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">EventHub</span>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
              Yeni Şifre Belirleyin
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              <span className="font-semibold text-slate-700 dark:text-slate-300">{email}</span> hesabı için güvenli ve yeni bir şifre girin.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* New Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Yeni Şifre
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Yeni Şifre Tekrarı
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password Requirements Indicator */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-850 space-y-2">
              <span className="block text-[10px] font-bold text-slate-500 dark:text-slate-455 uppercase tracking-wider mb-1">
                Şifre Güvenlik Kuralları:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  {newPassword.length >= 8 ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />}
                  <span>En az 8 Karakter</span>
                </div>
                <div className="flex items-center gap-2">
                  {/[A-Z]/.test(newPassword) ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />}
                  <span>En az 1 Büyük Harf</span>
                </div>
                <div className="flex items-center gap-2">
                  {/[a-z]/.test(newPassword) ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />}
                  <span>En az 1 Küçük Harf</span>
                </div>
                <div className="flex items-center gap-2">
                  {/\d/.test(newPassword) ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />}
                  <span>En az 1 Rakam</span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  {/[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\';\/~`]/.test(newPassword) ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />}
                  <span>En az 1 Özel Karakter veya Noktalama</span>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              className="w-full py-3 px-4 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-600/10 hover:shadow-violet-600/20 active:scale-[0.98] transition-all duration-150"
            >
              Şifreyi Güncelle ve Giriş Yap
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              onClick={() => navigate('/auth')}
              className="text-xs text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 font-semibold flex items-center justify-center gap-1.5 mx-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Vazgeç ve Giriş Sayfasına Dön
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
