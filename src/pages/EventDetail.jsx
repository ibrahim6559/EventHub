import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { EventDetailSkeleton } from '../components/Skeleton';
import { Calendar, Clock, MapPin, Users, Heart, Share2, ArrowLeft, Send, Check, Edit3, Trash2, Save, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, toggleFavorite, isFavorite, joinEvent, isJoined, updateEvent, deleteEvent } = useEvents();
  const { user } = useAuth();
  const { addToast } = useNotifications();
  
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Find event
  const event = events.find(e => e.id === parseInt(id));

  // Edit fields state
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editCapacity, setEditCapacity] = useState(100);
  const [editImage, setEditImage] = useState('');
  const [editCustomImage, setEditCustomImage] = useState('');

  // Sync edit states when event loads
  useEffect(() => {
    if (event) {
      setEditTitle(event.title);
      setEditDescription(event.description);
      setEditCategory(event.category);
      setEditDate(event.date);
      setEditTime(event.time);
      setEditLocation(event.location);
      setEditCity(event.city);
      setEditCapacity(event.capacity);
      setEditImage(event.image);
    }
  }, [event]);

  useEffect(() => {
    // Simulate loading for Skeleton view
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 700);
    return () => clearTimeout(timer);
  }, [id]);

  const handleDelete = async () => {
    const res = await deleteEvent(event.id);
    if (res) {
      navigate('/', { replace: true });
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editTitle || !editDescription || !editCategory || !editDate || !editTime || !editLocation || !editCity || !editCapacity) {
      addToast('Lütfen tüm alanları doldurun.', 'error');
      return;
    }

    // Past date check
    const selectedDateTime = new Date(`${editDate}T${editTime}`);
    const now = new Date();
    if (selectedDateTime < now) {
      addToast('Etkinlik tarihi ve saati geçmiş bir zaman olamaz!', 'error');
      return;
    }

    const finalImage = editCustomImage || editImage;

    const success = await updateEvent(event.id, {
      title: editTitle,
      description: editDescription,
      category: editCategory,
      date: editDate,
      time: editTime,
      location: editLocation,
      city: editCity,
      capacity: parseInt(editCapacity) || 100,
      image: finalImage,
    });

    if (success) {
      setEditMode(false);
    }
  };

  if (!event) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Etkinlik bulunamadı!</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Aradığınız etkinlik silinmiş veya taşınmış olabilir.</p>
        <Link to="/" className="mt-6 px-6 py-2.5 bg-violet-600 hover:bg-violet-750 text-white rounded-xl font-semibold transition-all">
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  const isFav = isFavorite(event.id, user?.email);
  const hasJoined = isJoined(event.id, user?.email);
  const spotsLeft = event.capacity - event.attendees.length;
  const isFull = spotsLeft <= 0;
  const capacityPercent = Math.min(100, (event.attendees.length / event.capacity) * 100);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJoin = async () => {
    if (!user) {
      navigate('/auth', { state: { from: { pathname: `/event/${event.id}` } } });
      return;
    }
    await joinEvent(event.id, user);
  };

  // Google Maps Free Embed URL
  const mapQuery = `${event.location}, ${event.city}`;
  const embedMapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  if (loading) {
    return <EventDetailSkeleton />;
  }

  // Edit Mode rendering
  if (editMode) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 p-6 sm:p-10 shadow-xl space-y-8">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-display text-slate-900 dark:text-white">Etkinliği Düzenle</h2>
              <p className="text-xs text-slate-400 mt-1">Etkinlik detaylarınızı güncelleyin ve kaydedin.</p>
            </div>
            <button
              onClick={() => setEditMode(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-655"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="border-t border-slate-100 dark:border-slate-800/60 my-4" />
          <form onSubmit={handleUpdate} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2">Etkinlik Başlığı</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2">Açıklama</label>
              <textarea
                required
                rows={5}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm leading-relaxed focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
            {/* Category and Capacity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2">Kategori</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm font-semibold appearance-none focus:outline-none focus:ring-1 focus:ring-violet-500"
                >
                  {['Teknoloji', 'Müzik', 'Sanat', 'Spor', 'İş', 'Eğitim', 'Eğlence'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2">Kontenjan</label>
                <input
                  type="number"
                  required
                  value={editCapacity}
                  onChange={(e) => setEditCapacity(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>
            </div>
            {/* Date and Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2">Tarih</label>
                <input
                  type="date"
                  required
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2">Saat</label>
                <input
                  type="time"
                  required
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>
            </div>
            {/* City and Location */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2">Şehir</label>
                <select
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm font-semibold appearance-none focus:outline-none focus:ring-1 focus:ring-violet-500"
                >
                  {['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Eskişehir', 'Muğla', 'Trabzon'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2">Konum / Adres</label>
                <input
                  type="text"
                  required
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>
            </div>
            {/* Image selector */}
            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase">Kapak Fotoğrafı</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="inline-flex items-center justify-center px-4 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer w-full text-center bg-white/50 dark:bg-slate-950/50">
                    Cihazdan Fotoğraf Seç
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setEditCustomImage(reader.result);
                            setEditImage('');
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
                <div>
                  <input
                    type="url"
                    placeholder="Veya görsel URL'si girin..."
                    value={editCustomImage.startsWith('data:') ? '' : editCustomImage}
                    onChange={(e) => {
                      setEditCustomImage(e.target.value);
                      setEditImage('');
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm font-semibold h-full focus:outline-none focus:ring-1 focus:ring-violet-500"
                  />
                </div>
              </div>
              <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <img
                  src={editCustomImage || editImage}
                  alt="edit-preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/60">
              <button
                type="button"
                onClick={() => setEditMode(false)}
                className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 text-slate-655 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl shadow-md transition-colors"
              >
                Değişiklikleri Kaydet
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-450 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Etkinliklere Geri Dön</span>
        </Link>

        {/* Share & Favorite Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-350 transition-all flex items-center gap-1.5 text-xs font-semibold"
            title="Bağlantıyı kopyala"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'Kopyalandı' : 'Paylaş'}</span>
          </button>
          
          <button
            onClick={() => toggleFavorite(event.id, user?.email)}
            className={`p-2.5 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-semibold ${
              isFav
                ? 'border-rose-200 bg-rose-50 text-rose-500 dark:bg-rose-950/20 dark:border-rose-900/50'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-350'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
            <span>{isFav ? 'Favorilerimde' : 'Favorilere Ekle'}</span>
          </button>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Area: Title, Cover Photo, Description, Map, Attendees (8 Cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Cover Photo */}
          <div className="relative h-[250px] sm:h-[400px] w-full rounded-3xl overflow-hidden shadow-lg bg-slate-900">
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            {/* Category tag */}
            <span className="absolute top-6 left-6 px-3 py-1.5 bg-violet-600/90 text-white backdrop-blur-sm text-xs font-bold rounded-xl uppercase tracking-wider shadow-sm">
              {event.category}
            </span>
          </div>

          {/* Title & Description */}
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white leading-tight">
              {event.title}
            </h1>
            <div className="border-t border-slate-100 dark:border-slate-800 my-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Etkinlik Açıklaması</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm whitespace-pre-line font-light">
              {event.description}
            </p>
          </div>

          {/* Map Area (Harita Alanı) */}
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Etkinlik Konumu</h3>
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm h-64 bg-slate-100 dark:bg-slate-950 relative">
              <iframe
                title={`map-${event.title}`}
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                marginHeight="0"
                marginWidth="0"
                src={embedMapUrl}
                className="filter dark:brightness-90 dark:contrast-100"
              />
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 font-medium">
              <MapPin className="w-3.5 h-3.5" />
              {event.location}, {event.city}
            </p>
          </div>

          {/* Attendees Area (Katılımcılar) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Katılımcılar</span>
                <span className="text-xs px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full font-bold">
                  {event.attendees.length} / {event.capacity}
                </span>
              </h3>
            </div>

            {event.attendees.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-250 dark:border-slate-800 rounded-2xl">
                <p className="text-sm text-slate-400 dark:text-slate-500">Henüz kimse kaydolmadı. İlk katılan siz olun!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {event.attendees.map((attendee, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-xl border border-slate-150/70 dark:border-slate-800/60 bg-white/40 dark:bg-slate-900/20 backdrop-blur-sm"
                  >
                    <img
                      src={attendee.avatar}
                      alt={attendee.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {attendee.name} {attendee.surname}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Area: Sticky Panel / Ticket Info & Organizer (4 Cols) */}
        <div className="lg:col-span-4 lg:self-start lg:sticky lg:top-24 space-y-6">
          
          {/* Sticky Card Info Panel */}
          <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 p-6 shadow-lg space-y-6">
            
            {/* Quick Specs */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 rounded-2xl">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Tarih</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">{event.date}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 rounded-2xl">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Saat</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">{event.time}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 rounded-2xl">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Konum</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white truncate" title={event.location}>{event.location}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800/80 my-4" />

            {/* Quota Gauge */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>Kontenjan Durumu</span>
                <span>{event.attendees.length} / {event.capacity}</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-indigo-650 rounded-full transition-all duration-500"
                  style={{ width: `${capacityPercent}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                {isFull ? 'Kontenjan dolmuştur.' : `${spotsLeft} kişilik yer kaldı.`}
              </p>
            </div>

            {user?.email?.toLowerCase() === event.organizer.email?.toLowerCase() ? (
              <div className="space-y-3">
                <button
                  onClick={() => setEditMode(true)}
                  className="w-full py-3.5 px-4 text-sm font-semibold rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-650 hover:from-violet-700 hover:to-indigo-700 text-white shadow-md shadow-violet-600/10 hover:shadow-violet-600/20 flex items-center justify-center gap-2 transition-all"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Etkinliği Düzenle</span>
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full py-3.5 px-4 text-sm font-semibold rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-650 dark:bg-rose-950/20 dark:hover:bg-rose-950/30 dark:text-rose-455 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center gap-2 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Etkinliği Sil</span>
                </button>
              </div>
            ) : (
              /* Join Action Button */
              <button
                onClick={handleJoin}
                disabled={isFull && !hasJoined}
                className={`w-full py-3.5 px-4 text-sm font-semibold rounded-2xl shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
                  hasJoined
                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/30 dark:text-rose-455 border border-rose-200 dark:border-rose-900/50 shadow-none'
                    : isFull
                      ? 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500 cursor-not-allowed shadow-none'
                      : 'bg-gradient-to-r from-violet-600 to-indigo-650 hover:from-violet-700 hover:to-indigo-700 text-white shadow-violet-600/10 hover:shadow-violet-600/20'
                }`}
              >
                {hasJoined ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Katılmaktan Vazgeç</span>
                  </>
                ) : isFull ? (
                  <span>Kontenjan Dolu</span>
                ) : (
                  <span>Etkinliğe Katıl</span>
                )}
              </button>
            )}

          </div>

          {/* Organizer Card */}
          <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 p-6 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Organizatör</h4>
            <div className="flex items-center gap-3">
              <img
                src={event.organizer.avatar}
                alt={event.organizer.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-violet-500/20"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{event.organizer.name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{event.organizer.email}</p>
              </div>
            </div>
            
            {/* Contact Button simulation */}
            <a
              href={`mailto:${event.organizer.email}?subject=EventHub - ${encodeURIComponent(event.title)} Hakkında`}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              Organizatörle İletişime Geç
            </a>
          </div>

        </div>

      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 z-10"
            >
              <div className="flex gap-3 text-rose-500">
                <AlertCircle className="w-10 h-10 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Etkinliği silmek istediğinize emin misiniz?</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    Bu işlem geri alınamaz. Etkinliğe katılan tüm kullanıcıların kayıtları silinecek ve etkinlik yayından kaldırılacaktır.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-655 dark:text-slate-350 text-xs font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850"
                >
                  Vazgeç
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-750 text-white text-xs font-semibold rounded-xl"
                >
                  Evet, Etkinliği Sil
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default EventDetail;
