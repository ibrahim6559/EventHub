import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { useNotifications } from '../context/NotificationContext';
import { MapPin, Phone, Mail, Award, Edit3, X, Save, Plus, Heart, Calendar, Users, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const CITIES = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Eskişehir', 'Muğla', 'Trabzon'];

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { events, isJoined, isFavorite } = useEvents();
  const { addToast } = useNotifications();

  // Tab state: 'joined' | 'created' | 'favorites'
  const [activeTab, setActiveTab] = useState('joined');
  const [editMode, setEditMode] = useState(false);

  // Edit fields state
  const [name, setName] = useState(user?.name || '');
  const [surname, setSurname] = useState(user?.surname || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState(user?.interests || []);

  const handleAddInterest = (e) => {
    e.preventDefault();
    if (!interestInput.trim()) return;
    if (interests.includes(interestInput.trim())) {
      addToast('Bu ilgi alanı zaten ekli!', 'info');
      return;
    }
    setInterests(prev => [...prev, interestInput.trim()]);
    setInterestInput('');
  };

  const handleRemoveInterest = (tag) => {
    setInterests(prev => prev.filter(t => t !== tag));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name || !surname || !phone || !city) {
      addToast('Lütfen zorunlu alanları doldurun.', 'error');
      return;
    }

    const res = await updateProfile({
      name,
      surname,
      phone,
      city,
      avatar,
      interests,
    });

    if (res.success) {
      addToast('Profil bilgileriniz güncellendi!', 'success');
      setEditMode(false);
    } else {
      addToast(res.message, 'error');
    }
  };

  // Filter events based on relations
  const joinedList = events.filter(e => isJoined(e.id, user?.email));
  const createdList = events.filter(e => e.organizer.email.toLowerCase() === user?.email.toLowerCase());
  const favoriteList = events.filter(e => isFavorite(e.id, user?.email));

  const getActiveList = () => {
    switch (activeTab) {
      case 'created':
        return createdList;
      case 'favorites':
        return favoriteList;
      case 'joined':
      default:
        return joinedList;
    }
  };

  const activeEvents = getActiveList();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* 1. Profile Header Card */}
      <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 p-6 sm:p-10 shadow-xl relative overflow-hidden">
        
        {/* Decorative background blur */}
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />

        {editMode ? (
          /* Profile Edit Form */
          <form onSubmit={handleSave} className="space-y-6 relative z-10">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Profili Düzenle</h2>
              <button
                type="button"
                onClick={() => setEditMode(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {/* Avatar input */}
              <div className="md:col-span-3 flex flex-col items-center gap-4">
                <img
                  src={avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'}
                  alt="Avatar preview"
                  className="w-28 h-28 rounded-full object-cover ring-4 ring-violet-500/20"
                />
                <div className="w-full text-center">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 text-center">Profil Fotoğrafı Seç</label>
                  <label className="inline-flex items-center justify-center px-3 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-655 dark:text-slate-350 cursor-pointer transition-colors w-full bg-slate-50 dark:bg-slate-950">
                    Cihazdan Fotoğraf Yükle
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setAvatar(reader.result);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* General Fields */}
              <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1">Ad</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1">Soyad</label>
                  <input
                    type="text"
                    required
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1">Telefon</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 mb-1">Şehir</label>
                  <select
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none"
                  >
                    {CITIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Interests editing */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">İlgi Alanları</label>
              <div className="flex flex-wrap gap-2">
                {interests.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 text-xs font-bold rounded-lg"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(tag)}
                      className="text-violet-400 hover:text-rose-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  placeholder="Yeni ilgi alanı yazın..."
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  className="flex-grow px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddInterest}
                  className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold rounded-lg hover:bg-slate-850 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Ekle
                </button>
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditMode(false)}
                className="px-5 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-sm font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-violet-600 hover:bg-violet-750 text-white text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Profili Kaydet
              </button>
            </div>
          </form>
        ) : (
          /* Profile Detail View */
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <img
                src={user?.avatar}
                alt={`${user?.name} avatar`}
                className="w-28 h-28 rounded-full object-cover ring-4 ring-violet-500/20"
              />
            </div>

            {/* Info Grid */}
            <div className="flex-grow space-y-4 text-center md:text-left">
              <div>
                <h1 className="text-3xl font-black font-display text-slate-900 dark:text-white tracking-tight">
                  {user?.name} {user?.surname}
                </h1>
                <p className="text-sm text-slate-400 dark:text-slate-500 font-semibold">{user?.email}</p>
              </div>

              {/* Metas */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {user?.city}
                </span>
                <span className="hidden md:inline h-4 w-px bg-slate-200 dark:bg-slate-800" />
                <span className="flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-slate-400" />
                  {user?.phone}
                </span>
              </div>

              {/* Interest Tags */}
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">İlgi Alanlarım</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                  {user?.interests.map((tag) => (
                    <span
                      key={tag}
                      className="px-3.5 py-1.5 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 text-xs font-bold rounded-lg border border-violet-100/30"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Edit Trigger Button */}
            <button
              onClick={() => setEditMode(true)}
              className="md:self-start p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-350 transition-colors flex items-center gap-1.5 text-xs font-bold"
            >
              <Edit3 className="w-4 h-4" />
              <span>Profili Düzenle</span>
            </button>
          </div>
        )}

      </div>

      {/* 2. Tabs: Joined, Created, Favorites */}
      <div className="space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200/50 dark:border-slate-800/50 gap-6">
          {[
            { id: 'joined', label: 'Katıldığım Etkinlikler', count: joinedList.length },
            { id: 'created', label: 'Oluşturduğum Etkinlikler', count: createdList.length },
            { id: 'favorites', label: 'Favorilerim', count: favoriteList.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 text-sm font-semibold relative transition-colors ${
                activeTab === tab.id
                  ? 'text-violet-650 dark:text-violet-400'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{tab.label}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  activeTab === tab.id ? 'bg-violet-100 dark:bg-violet-950/30 text-violet-650' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}>
                  {tab.count}
                </span>
              </div>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 left-0 w-full h-0.5 bg-violet-600 dark:bg-violet-400"
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content Event Grid */}
        {activeEvents.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
            <p className="text-slate-400 dark:text-slate-500 text-sm">Bu sekmede henüz gösterilecek etkinlik bulunmamaktadır.</p>
            {activeTab === 'created' && (
              <Link
                to="/create-event"
                className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 bg-violet-600 hover:bg-violet-750 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" /> Etkinlik Oluştur
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeEvents.map(event => (
              <ProfileEventCard key={event.id} event={event} relation={activeTab} />
            ))}
          </div>
        )}

      </div>

    </div>
  );
};

// Sub-component: Mini Event Card for Profile tabs
const ProfileEventCard = ({ event, relation }) => {
  const getBadge = () => {
    switch (relation) {
      case 'created':
        return <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 rounded text-[10px] font-bold">Oluşturduğum</span>;
      case 'favorites':
        return <span className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/20 text-rose-650 dark:text-rose-455 rounded text-[10px] font-bold">Favori</span>;
      case 'joined':
      default:
        return <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-455 rounded text-[10px] font-bold">Katılıyorum</span>;
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col h-full group">
      
      {/* Cover */}
      <div className="h-32 w-full overflow-hidden relative">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {getBadge()}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-grow flex flex-col justify-between gap-3">
        <div>
          <span className="text-[10px] text-violet-650 dark:text-violet-400 font-bold uppercase tracking-wider">{event.category}</span>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-violet-600 transition-colors leading-tight mt-1">
            {event.title}
          </h3>
          <div className="flex flex-col gap-1 mt-2 text-[11px] text-slate-400 dark:text-slate-500 font-semibold">
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> {event.date} • {event.time}</span>
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {event.location}</span>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800/60 pt-2 flex items-center justify-between mt-auto">
          <span className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500 font-semibold">
            <Users className="w-3.5 h-3.5" />
            {event.attendees.length} Katılımcı
          </span>
          <Link
            to={`/event/${event.id}`}
            className="flex items-center gap-1 px-3 py-1 bg-slate-50 dark:bg-slate-850 hover:bg-violet-600 hover:text-white dark:hover:bg-violet-600 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-300 transition-all"
          >
            <Eye className="w-3 h-3" /> İncele
          </Link>
        </div>
      </div>

    </div>
  );
};

export default Profile;
