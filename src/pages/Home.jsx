import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { EventCardSkeleton } from '../components/Skeleton';
import { Search, MapPin, Calendar as CalendarIcon, SlidersHorizontal, ChevronLeft, ChevronRight, Star, Users, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = [
  { name: 'Tümü', icon: '🌟' },
  { name: 'Teknoloji', icon: '💻' },
  { name: 'Müzik', icon: '🎵' },
  { name: 'Sanat', icon: '🎨' },
  { name: 'Spor', icon: '⚽' },
  { name: 'İş', icon: '💼' },
  { name: 'Eğitim', icon: '📚' },
  { name: 'Eğlence', icon: '🍿' }
];

const Home = () => {
  const { events, toggleFavorite, isFavorite } = useEvents();
  const { user } = useAuth();
  
  // Loading & Filter states
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  // Active slide index for slider
  const [activeSlide, setActiveSlide] = useState(0);

  // Filter out featured events for slider
  const featuredEvents = events.filter(e => e.featured);

  // Auto slide effect
  useEffect(() => {
    if (featuredEvents.length === 0) return;
    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % featuredEvents.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [featuredEvents.length]);

  // Simulate skeleton loading on mount or filter changes
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 900);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery, selectedCity, selectedDate]);

  // Reset pagination when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedCity, selectedDate]);

  // Local dates for today matching (2026-06-26)
  const todayStr = '2026-06-26';

  // Extract cities from events for search filter
  const cities = Array.from(new Set(events.map(e => e.city)));

  // Filter events
  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          event.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'Tümü' || event.category === selectedCategory;
    const matchesCity = !selectedCity || event.city === selectedCity;
    const matchesDate = !selectedDate || event.date === selectedDate;

    return matchesSearch && matchesCategory && matchesCity && matchesDate;
  });

  // Split into sections
  const todayEvents = filteredEvents.filter(e => e.date === todayStr);
  
  // Popular events (sorted by participant count)
  const popularEvents = [...filteredEvents].sort((a, b) => b.attendees.length - a.attendees.length).slice(0, 3);

  // Upcoming events (dates > today)
  const upcomingEvents = filteredEvents.filter(e => e.date > todayStr).sort((a, b) => a.date.localeCompare(b.date));

  // Paginated "All Events" list
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedEvents = filteredEvents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  const prevSlide = () => {
    setActiveSlide(prev => (prev - 1 + featuredEvents.length) % featuredEvents.length);
  };

  const nextSlide = () => {
    setActiveSlide(prev => (prev + 1) % featuredEvents.length);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Tümü');
    setSelectedCity('');
    setSelectedDate('');
  };

  return (
    <div className="space-y-12 pb-16">
      
      {/* 1. Large Slider (Büyük Slider) */}
      {featuredEvents.length > 0 && (
        <div className="relative w-full h-[320px] md:h-[480px] rounded-3xl overflow-hidden shadow-xl bg-slate-900 group">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 w-full h-full"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent z-10" />
              <img
                src={featuredEvents[activeSlide].image}
                alt={featuredEvents[activeSlide].title}
                className="w-full h-full object-cover object-center scale-105 group-hover:scale-100 transition-transform duration-[6000ms] ease-out"
              />
              <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 z-20 text-white flex flex-col justify-end">
                <span className="px-3 py-1 bg-violet-650/80 backdrop-blur-md rounded-full text-xs font-semibold self-start mb-3 border border-violet-550/30 uppercase tracking-wider">
                  Öne Çıkan Etkinlik • {featuredEvents[activeSlide].category}
                </span>
                <h1 className="text-2xl md:text-5xl font-black font-display tracking-tight leading-tight max-w-3xl drop-shadow-md">
                  {featuredEvents[activeSlide].title}
                </h1>
                <p className="text-sm md:text-base text-slate-200 mt-2 max-w-xl line-clamp-2 font-light">
                  {featuredEvents[activeSlide].description}
                </p>
                <div className="flex flex-wrap items-center gap-4 md:gap-6 mt-4 text-xs md:text-sm text-slate-300">
                  <span className="flex items-center gap-1.5"><CalendarIcon className="w-4 h-4 text-violet-400" /> {featuredEvents[activeSlide].date} @ {featuredEvents[activeSlide].time}</span>
                  <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-violet-400" /> {featuredEvents[activeSlide].location}</span>
                </div>
                <Link
                  to={`/event/${featuredEvents[activeSlide].id}`}
                  className="mt-6 inline-flex items-center justify-center gap-2 self-start px-6 py-3 text-sm font-semibold rounded-xl text-white bg-violet-600 hover:bg-violet-750 transition-colors shadow-lg shadow-violet-600/30"
                >
                  Detayları İncele <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Left Arrow */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-slate-900/60 hover:bg-slate-900 border border-slate-700/30 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          {/* Right Arrow */}
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-slate-900/60 hover:bg-slate-900 border border-slate-700/30 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Indicators */}
          <div className="absolute bottom-4 right-6 md:right-12 z-30 flex gap-2">
            {featuredEvents.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveSlide(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === activeSlide ? 'w-6 bg-violet-500' : 'w-2.5 bg-white/40'}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* 2. Categories, Search & Filtering (Arama Kutusu ve Filtreleme) */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
          {/* Search Input */}
          <div className="relative w-full md:flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Etkinlik adı, sanatçı veya mekan ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 dark:focus:border-violet-400 transition-all text-sm"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-2 px-4 py-3 border rounded-xl text-sm font-medium transition-colors w-full md:w-auto ${
                showFilters || selectedCity || selectedDate
                  ? 'border-violet-200 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 dark:border-violet-900/50'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-350'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Gelişmiş Filtreler</span>
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-md"
            >
              {/* City Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Şehir</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500 appearance-none"
                  >
                    <option value="">Tüm Şehirler</option>
                    {cities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Tarih</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                  />
                </div>
              </div>

              {/* Clear button */}
              <div className="flex items-end">
                <button
                  onClick={clearAllFilters}
                  className="w-full py-2.5 rounded-xl border border-dashed border-rose-200 hover:border-rose-500 hover:bg-rose-50 dark:border-rose-950 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-sm font-semibold transition-colors"
                >
                  Filtreleri Temizle
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3. Category Pills (Kategoriler) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none custom-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                selectedCategory === cat.name
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-md scale-102'
                  : 'bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 text-slate-650 dark:text-slate-350 hover:border-slate-350 dark:hover:border-slate-700'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Conditional Rendering: Skeletons vs Real Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(n => <EventCardSkeleton key={n} />)}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
          <p className="text-slate-400 dark:text-slate-500 text-lg">Seçilen filtrelere uygun etkinlik bulunamadı.</p>
          <button
            onClick={clearAllFilters}
            className="mt-4 px-5 py-2.5 bg-violet-600 hover:bg-violet-750 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="space-y-16">
          
          {/* A. BUGÜNÜN ETKİNLİKLERİ (Today's Events) */}
          {todayEvents.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="flex h-3.5 w-3.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-450 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
                </span>
                <h2 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white">
                  Bugünün Etkinlikleri
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {todayEvents.map(event => (
                  <HorizontalEventCard
                    key={event.id}
                    event={event}
                    isFav={isFavorite(event.id, user?.email)}
                    onFav={() => toggleFavorite(event.id, user?.email)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* B. EN POPÜLER ETKİNLİKLER (Popular Events) */}
          {popularEvents.length > 0 && (
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white">
                  En Popüler Etkinlikler
                </h2>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
                  <span>Popülerlik Sıralaması</span>
                  <Star className="w-3.5 h-3.5 fill-violet-600 dark:fill-violet-400" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {popularEvents.map(event => (
                  <VerticalEventCard
                    key={event.id}
                    event={event}
                    isFav={isFavorite(event.id, user?.email)}
                    onFav={() => toggleFavorite(event.id, user?.email)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* C. YAKLAŞAN ETKİNLİKLER (Upcoming Events) */}
          {upcomingEvents.length > 0 && (
            <section className="space-y-6">
              <h2 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white">
                Yaklaşan Etkinlikler
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {upcomingEvents.slice(0, 4).map(event => (
                  <VerticalEventCard
                    key={event.id}
                    event={event}
                    isFav={isFavorite(event.id, user?.email)}
                    onFav={() => toggleFavorite(event.id, user?.email)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* D. TÜM ETKİNLİKLER (Paginated List) */}
          <section className="space-y-6 pt-6 border-t border-slate-200/50 dark:border-slate-800/50">
            <h2 className="text-2xl font-black font-display tracking-tight text-slate-900 dark:text-white">
              Tüm Etkinlikler
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {paginatedEvents.map(event => (
                <VerticalEventCard
                  key={event.id}
                  event={event}
                  isFav={isFavorite(event.id, user?.email)}
                  onFav={() => toggleFavorite(event.id, user?.email)}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-6">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-655 dark:text-slate-400 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all ${
                      currentPage === page
                        ? 'bg-violet-600 text-white shadow-md'
                        : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-655 dark:text-slate-400 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </section>

        </div>
      )}

    </div>
  );
};

// Sub-components: Cards
const VerticalEventCard = ({ event, isFav, onFav }) => {
  return (
    <motion.div
      layout
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full relative group"
    >
      {/* Favorite Button */}
      <button
        onClick={onFav}
        className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/20 text-slate-400 hover:text-rose-500 transition-colors"
      >
        <Star className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400 hover:text-rose-500'}`} />
      </button>

      {/* Event Image */}
      <Link to={`/event/${event.id}`} className="h-44 w-full overflow-hidden block">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
        />
      </Link>

      {/* Content */}
      <div className="p-4 flex-grow flex flex-col justify-between gap-3">
        <div>
          {/* Category & Date */}
          <div className="flex justify-between items-center text-xs">
            <span className="px-2.5 py-1 bg-violet-50 dark:bg-violet-950/20 text-violet-650 dark:text-violet-400 font-semibold rounded-md uppercase tracking-wider">
              {event.category}
            </span>
            <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1 font-medium">
              <CalendarIcon className="w-3.5 h-3.5" />
              {event.date}
            </span>
          </div>

          {/* Title & Description */}
          <Link to={`/event/${event.id}`} className="mt-3 block">
            <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors leading-tight">
              {event.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
              {event.description}
            </p>
          </Link>
        </div>

        <div>
          <div className="border-t border-slate-100 dark:border-slate-800/60 my-2" />

          {/* Organizer & Capacity Info */}
          <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-2">
              <img
                src={event.organizer.avatar}
                alt="organizer avatar"
                className="w-6 h-6 rounded-full object-cover border border-slate-200 dark:border-slate-800"
              />
              <span className="text-slate-655 dark:text-slate-350 line-clamp-1 truncate max-w-[100px] font-medium">
                {event.organizer.name}
              </span>
            </div>
            <span className="flex items-center gap-1 text-slate-400 dark:text-slate-500 font-medium">
              <Users className="w-3.5 h-3.5 text-slate-450" />
              {event.attendees.length}/{event.capacity} Katılımcı
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const HorizontalEventCard = ({ event, isFav, onFav }) => {
  return (
    <motion.div
      layout
      whileHover={{ scale: 1.01 }}
      className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row h-full relative group"
    >
      {/* Favorite Button */}
      <button
        onClick={onFav}
        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/20 text-slate-400 hover:text-rose-500 transition-colors"
      >
        <Star className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-450'}`} />
      </button>

      {/* Image */}
      <Link to={`/event/${event.id}`} className="w-full sm:w-[180px] h-40 sm:h-auto flex-shrink-0 overflow-hidden block">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-305"
        />
      </Link>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Category & Date */}
          <div className="flex justify-between items-center text-xs">
            <span className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 font-bold rounded-md uppercase tracking-wider">
              {event.category}
            </span>
            <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1 font-semibold">
              <CalendarIcon className="w-3.5 h-3.5" />
              Bugün @ {event.time}
            </span>
          </div>

          {/* Title & Desc */}
          <Link to={`/event/${event.id}`} className="block">
            <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors leading-tight">
              {event.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
              {event.description}
            </p>
          </Link>
        </div>

        {/* Location & Quota Info */}
        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800/60 mt-auto">
          <span className="flex items-center gap-1 text-slate-550 dark:text-slate-400 truncate max-w-[200px]">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {event.location}
          </span>
          <span className="text-violet-650 dark:text-violet-400 font-semibold">
            {event.capacity - event.attendees.length} Kontenjan Kaldı
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default Home;
