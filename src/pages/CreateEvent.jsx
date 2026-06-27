import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Calendar, Clock, MapPin, Users, Image as ImageIcon, Type, AlignLeft, Sparkles } from 'lucide-react';

const CATEGORIES = ['Teknoloji', 'Müzik', 'Sanat', 'Spor', 'İş', 'Eğitim', 'Eğlence'];
const CITIES = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Eskişehir', 'Muğla', 'Trabzon'];

// Predefined premium image presets for easier event creation
const IMAGE_PRESETS = [
  { name: 'Teknoloji', url: 'https://images.unsplash.com/photo-1591453089816-0fbb971b454c?auto=format&fit=crop&q=80&w=800' },
  { name: 'Müzik/Konser', url: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=800' },
  { name: 'İş/Konferans', url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800' },
  { name: 'Spor/Doğa', url: 'https://images.unsplash.com/photo-1541614101331-1a5a3a194e92?auto=format&fit=crop&q=80&w=800' },
  { name: 'Yemek/Gurme', url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=800' },
  { name: 'Sanat/Tiyatro', url: 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&q=80&w=800' }
];

const CreateEvent = () => {
  const { addEvent } = useEvents();
  const { user } = useAuth();
  const { addToast } = useNotifications();
  const navigate = useNavigate();

  // Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [capacity, setCapacity] = useState('');
  const [image, setImage] = useState(IMAGE_PRESETS[0].url);
  const [customImage, setCustomImage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !description || !category || !date || !time || !location || !city || !capacity) {
      addToast('Lütfen tüm alanları doldurun.', 'error');
      return;
    }

    // Tarih ve saat kontrolü
    const selectedDateTime = new Date(`${date}T${time}`);
    const now = new Date();
    if (selectedDateTime < now) {
      addToast('Etkinlik tarihi ve saati geçmiş bir zaman olamaz!', 'error');
      return;
    }

    const finalImage = customImage || image;

    const res = await addEvent({
      title,
      description,
      category,
      date,
      time,
      location,
      city,
      capacity,
      image: finalImage,
    }, user);

    if (res.success) {
      navigate(`/event/${res.eventId}`);
    } else {
      addToast(res.message || 'Etkinlik oluşturulurken bir hata oluştu.', 'error');
    }
  };

  const handleSelectPreset = (url) => {
    setCustomImage('');
    setImage(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 p-6 sm:p-10 shadow-xl space-y-8">
        
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-violet-100 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 rounded-2xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900 dark:text-white tracking-tight">
              Yeni Etkinlik Oluştur
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Topluluğunuzu bir araya getirin ve harika bir organizasyon başlatın.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800/60 my-6" />

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Type className="w-4 h-4 text-slate-400" />
              Etkinlik Başlığı
            </label>
            <input
              type="text"
              required
              placeholder="Örn: React ile Modern Web Arayüzleri Atölyesi"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm font-semibold"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <AlignLeft className="w-4 h-4 text-slate-400" />
              Etkinlik Açıklaması
            </label>
            <textarea
              required
              rows={5}
              maxLength={800}
              placeholder="Etkinliğin amacı, konuşmacılar, program akışı ve katılımcıların getirmesi gerekenler hakkında detaylı bilgi verin..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm leading-relaxed"
            />
            <span className="flex justify-end text-[10px] text-slate-400 font-bold">
              {description.length} / 800 Karakter
            </span>
          </div>

          {/* Category and Capacity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-2">
                Kategori
              </label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm font-semibold appearance-none"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Capacity (Maksimum Katılımcı) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" />
                Maksimum Katılımcı Kontenjanı
              </label>
              <input
                type="number"
                required
                min={2}
                max={5000}
                placeholder="Örn: 150"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm font-semibold"
              />
            </div>
          </div>

          {/* Date and Time Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Date */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                Tarih
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm font-semibold"
              />
            </div>

            {/* Time */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                Saat
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm font-semibold"
              />
            </div>
          </div>

          {/* Location and City Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* City */}
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                Şehir
              </label>
              <select
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm font-semibold appearance-none"
              >
                <option value="">Seçin</option>
                {CITIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                Açık Adres / Mekan İsmi
              </label>
              <input
                type="text"
                required
                placeholder="Örn: Lütfi Kırdar Kongre Salonu, Şişli"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm font-semibold"
              />
            </div>
          </div>

          {/* Cover Photo Area (Kapak Fotoğrafı) */}
          <div className="space-y-4">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-slate-400" />
              Kapak Fotoğrafı
            </label>

            {/* Presets Selection */}
            <div className="space-y-2">
              <p className="text-xs text-slate-450 dark:text-slate-500 font-semibold">Hazır Şablonlardan Seçin:</p>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {IMAGE_PRESETS.map((preset) => {
                  const isSelected = (preset.url === image && !customImage);
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleSelectPreset(preset.url)}
                      className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all ${
                        isSelected ? 'border-violet-500 scale-102 ring-4 ring-violet-500/10' : 'border-transparent hover:scale-102'
                      }`}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-slate-950/50 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-white leading-tight text-center">{preset.name}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* File upload or Custom Image URL input */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="inline-flex items-center justify-center px-4 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-350 cursor-pointer transition-colors w-full text-center bg-white/50 dark:bg-slate-950/50">
                  Cihazdan Fotoğraf Seç
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setCustomImage(reader.result);
                          setImage('');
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
                  value={customImage.startsWith('data:') ? '' : customImage}
                  onChange={(e) => {
                    setCustomImage(e.target.value);
                    setImage('');
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all text-sm font-semibold h-full"
                />
              </div>
            </div>

            {/* Visual Preview */}
            <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <img
                src={customImage || image}
                alt="cover-preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback image in case input URL fails
                  e.target.src = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=800';
                }}
              />
              <div className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-semibold">
                Önizleme
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800/60 my-6" />

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 px-4 text-base font-bold rounded-2xl text-white bg-gradient-to-r from-violet-600 to-indigo-650 hover:from-violet-750 hover:to-indigo-750 shadow-lg shadow-violet-600/10 hover:shadow-violet-600/20 active:scale-[0.99] transition-all duration-150"
          >
            Etkinliği Yayınla
          </button>
        </form>

      </div>
    </div>
  );
};

export default CreateEvent;
