import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Phone, MapPin, Eye, EyeOff, Calendar, AlertCircle } from 'lucide-react';
import axios from 'axios';

const Auth = () => {
  const { login, register, rememberMe, checkEmailExists, generateResetToken } = useAuth();
  const { addToast } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect target after login (default to Home)
  const from = location.state?.from?.pathname || '/';

  // Views: 'login' | 'register' | 'forgot'
  const [view, setView] = useState('login');
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(rememberMe);

  const [regName, setRegName] = useState('');
  const [regSurname, setRegSurname] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');

  // Simulation Modals States
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const validateEmail = (mail) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(mail);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Lütfen tüm alanları doldurun.', 'error');
      return;
    }
    if (!validateEmail(email)) {
      addToast('Lütfen geçerli bir e-posta adresi girin (örn: isim@domain.com).', 'error');
      return;
    }
    const res = await login(email, password, remember);
    if (res.success) {
      addToast('Başarıyla giriş yapıldı!', 'success');
      navigate(from, { replace: true });
    } else {
      addToast(res.message, 'error');
    }
  };

  const validatePassword = (pass) => {
    if (pass.length < 8) return { valid: false, message: 'Şifre en az 8 karakter olmalıdır!' };
    if (!/[a-z]/.test(pass)) return { valid: false, message: 'Şifre en az bir küçük harf içermelidir!' };
    if (!/[A-Z]/.test(pass)) return { valid: false, message: 'Şifre en az bir büyük harf içermelidir!' };
    if (!/\d/.test(pass)) return { valid: false, message: 'Şifre en az bir rakam içermelidir!' };
    if (!/[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\';\/~`]/.test(pass)) return { valid: false, message: 'Şifre en az bir özel karakter veya noktalama işareti içermelidir!' };
    return { valid: true };
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regName || !regSurname || !regEmail || !regPassword || !regCity || !regPhone) {
      addToast('Lütfen tüm alanları doldurun.', 'error');
      return;
    }

    if (regName.length > 25 || regSurname.length > 25) {
      addToast('Ad ve Soyad alanları en fazla 25 karakter olmalıdır!', 'error');
      return;
    }

    if (!validateEmail(regEmail)) {
      addToast('Lütfen geçerli bir e-posta adresi girin (örn: isim@domain.com).', 'error');
      return;
    }

    // Phone validation: exactly 10 digits
    const digitsOnlyPhone = regPhone.replace(/\D/g, '');
    if (digitsOnlyPhone.length !== 10) {
      addToast('Telefon numarası başında sıfır olmadan tam olarak 10 haneli olmalıdır (örn: 5551234567).', 'error');
      return;
    }

    const passCheck = validatePassword(regPassword);
    if (!passCheck.valid) {
      addToast(passCheck.message, 'error');
      return;
    }

    const res = await register({
      name: regName,
      surname: regSurname,
      email: regEmail,
      password: regPassword,
      phone: digitsOnlyPhone,
      city: regCity,
    });

    if (res.success) {
      addToast('Kayıt oluşturuldu ve giriş yapıldı!', 'success');
      navigate(from, { replace: true });
    } else {
      addToast(res.message, 'error');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      addToast('Lütfen e-posta adresinizi yazın.', 'error');
      return;
    }

    if (!validateEmail(forgotEmail)) {
      addToast('Lütfen geçerli bir e-posta adresi girin (örn: isim@domain.com).', 'error');
      return;
    }

    setIsSendingEmail(true);
    
    const emailExists = await checkEmailExists(forgotEmail);
    if (!emailExists) {
      addToast('Bu e-posta adresiyle kayıtlı bir kullanıcı bulunamadı!', 'error');
      setIsSendingEmail(false);
      return;
    }

    const token = await generateResetToken(forgotEmail);
    if (!token) {
      addToast('Sıfırlama anahtarı oluşturulamadı.', 'error');
      setIsSendingEmail(false);
      return;
    }

    const resetLink = `${window.location.origin}/reset-password?email=${encodeURIComponent(forgotEmail)}&token=${token}`;

    axios.post(`https://formsubmit.co/ajax/${forgotEmail}`, {
      _subject: 'EventHub Şifre Sıfırlama Talebi',
      message: `Merhaba,\n\nEventHub hesabınızın şifresini sıfırlamak için lütfen aşağıdaki bağlantıya tıklayın:\n\n${resetLink}\n\nBu bağlantı tek kullanımlıktır ve güvenliğiniz için sadece e-posta kutunuzdan erişilebilir.\n\nİyi günler,\nEventHub Güvenlik Ekibi`,
      _honey: ''
    })
    .then((response) => {
      setIsSendingEmail(false);
      addToast('Şifre sıfırlama e-postası başarıyla gönderildi! Lütfen gelen kutunuzu kontrol edin.', 'success');
      addToast('Not: Eğer ilk defa e-posta alıyorsanız, önce gelen kutunuzdaki aktivasyon mailini (Activate) onaylamanız gerekebilir.', 'info');
      setView('login');
    })
    .catch((error) => {
      setIsSendingEmail(false);
      addToast('E-posta gönderilirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.', 'error');
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-gradient-to-tr from-slate-50 via-violet-50/20 to-indigo-50/20 dark:from-slate-950 dark:via-violet-950/5 dark:to-indigo-950/5">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl shadow-2xl">
        
        {/* Left Side: Illustration / Branding Panel */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-violet-600 to-indigo-700 p-12 flex-col justify-between text-white relative overflow-hidden">
          {/* Decorative Circles */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl -ml-20 -mb-20" />

          {/* Logo / Header */}
          <div className="flex items-center gap-2 relative z-10">
            <Calendar className="w-8 h-8" />
            <span className="font-display font-extrabold text-2xl tracking-tight">EventHub</span>
          </div>

          {/* Text message */}
          <div className="space-y-4 relative z-10 my-auto">
            <h2 className="text-3xl font-bold font-display leading-tight">
              Şehrindeki Etkinlikleri Keşfetmeye Hazır mısın?
            </h2>
            <p className="text-violet-100/90 text-sm leading-relaxed">
              Konserler, paneller, spor aktiviteleri, atölyeler ve daha fazlası burada. Hesabını oluştur, etkinliklere katıl veya kendi topluluğunu kur!
            </p>
          </div>

          {/* Footer of the panel */}
          <div className="text-xs text-violet-200/80 relative z-10">
            EventHub Etkinlik Yönetim Sistemi &copy; {new Date().getFullYear()}
          </div>
        </div>

        {/* Right Side: Forms (Switchable via Framer Motion) */}
        <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-center min-h-[500px]">
          <AnimatePresence mode="wait">
            
            {/* LOGIN FORM */}
            {view === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-3xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
                    Hoş Geldiniz
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                    EventHub hesabınıza giriş yaparak kaldığınız yerden devam edin.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {/* Email */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      E-posta Adresi
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Örn: deniz@example.com"
                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Şifre
                      </label>
                      <button
                        type="button"
                        onClick={() => setView('forgot')}
                        className="text-xs text-violet-600 dark:text-violet-400 hover:underline font-medium"
                      >
                        Şifremi Unuttum
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-12 pr-12 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:hover:text-slate-300"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="remember"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4.5 w-4.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950"
                    />
                    <label htmlFor="remember" className="ml-2 text-sm text-slate-600 dark:text-slate-350 cursor-pointer select-none">
                      Beni Hatırla
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-3 px-4 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-600/10 hover:shadow-violet-600/20 active:scale-[0.98] transition-all duration-150"
                  >
                    Giriş Yap
                  </button>
                </form>

                <div className="text-center pt-2">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Hesabınız yok mu?{' '}
                    <button
                      onClick={() => setView('register')}
                      className="text-violet-600 dark:text-violet-400 font-semibold hover:underline"
                    >
                      Kayıt Olun
                    </button>
                  </p>
                </div>
              </motion.div>
            )}

            {/* REGISTER FORM */}
            {view === 'register' && (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-3xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
                    Kayıt Olun
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                    EventHub dünyasına katılın, harika etkinlikleri kaçırmayın.
                  </p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  {/* Name and Surname */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                        Ad
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value.slice(0, 25))}
                          maxLength={25}
                          placeholder="Örn: Can"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                        Soyad
                      </label>
                      <input
                        type="text"
                        required
                        value={regSurname}
                        onChange={(e) => setRegSurname(e.target.value.slice(0, 25))}
                        maxLength={25}
                        placeholder="Örn: Yılmaz"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      E-posta Adresi
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Örn: can.yilmaz@example.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Şifre
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="•••••••• (En az 8 hane, Büyük/Küçük, Rakam, Özel)"
                        minLength={8}
                        className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Phone & City */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                        Telefon
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="tel"
                          required
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          maxLength={10}
                          placeholder="Örn: 5551234567"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                        Şehir
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <select
                          required
                          value={regCity}
                          onChange={(e) => setRegCity(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm appearance-none"
                        >
                          <option value="">Şehir Seçin</option>
                          {['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Eskişehir', 'Muğla', 'Trabzon'].map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Register Button */}
                  <button
                    type="submit"
                    className="w-full py-3 px-4 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-600/10 hover:shadow-violet-600/20 active:scale-[0.98] transition-all duration-150"
                  >
                    Kayıt Ol
                  </button>
                </form>

                <div className="text-center pt-2">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Zaten hesabınız var mı?{' '}
                    <button
                      onClick={() => setView('login')}
                      className="text-violet-600 dark:text-violet-400 font-semibold hover:underline"
                    >
                      Giriş Yapın
                    </button>
                  </p>
                </div>
              </motion.div>
            )}

            {/* FORGOT PASSWORD FORM */}
            {view === 'forgot' && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-3xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
                    Şifremi Unuttum
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                    E-posta adresinizi girin. Size şifrenizi sıfırlamanız için gerekli bağlantıyı içeren bir e-posta göndereceğiz.
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  {/* Email */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      E-posta Adresi
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="Örn: can.yilmaz@example.com"
                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
                      />
                    </div>
                  </div>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={isSendingEmail}
                    className={`w-full py-3 px-4 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-600/10 hover:shadow-violet-600/20 transition-all duration-150 ${isSendingEmail ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.98]'}`}
                  >
                    {isSendingEmail ? 'E-posta Gönderiliyor...' : 'Sıfırlama Bağlantısı Gönder'}
                  </button>
                </form>

                <div className="text-center pt-2 flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4 text-slate-400" />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Giriş sayfasına{' '}
                    <button
                      type="button"
                      onClick={() => setView('login')}
                      className="text-violet-600 dark:text-violet-400 font-semibold hover:underline"
                    >
                      Dönün
                    </button>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Auth;

