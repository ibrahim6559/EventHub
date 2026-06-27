import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNotifications } from './NotificationContext';
import { useAuth } from './AuthContext';

const EventContext = createContext();

const API_URL = `http://${window.location.hostname}/EventHub/api/events.php`;

export const EventProvider = ({ children }) => {
  const { addToast, addNotification } = useNotifications();
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [favorites, setFavorites] = useState({});
  const [joinedEvents, setJoinedEvents] = useState({});

  // Etkinlikleri sunucudan çek
  const loadEvents = async () => {
    try {
      const response = await axios.get(`${API_URL}?action=list`);
      if (response.data.success) {
        setEvents(response.data.events);
      }
    } catch (error) {
      console.error("Etkinlikler yüklenirken sunucu hatası:", error);
    }
  };

  // Kullanıcıya ait favorileri ve katılım listelerini sunucudan çek
  const loadUserLists = async (email) => {
    if (!email) {
      setFavorites({});
      setJoinedEvents({});
      return;
    }
    try {
      const response = await axios.get(`${API_URL}?action=listJoinedAndFavorites&email=${encodeURIComponent(email)}`);
      setFavorites({ [email]: response.data.favorites || [] });
      setJoinedEvents({ [email]: response.data.joinedEvents || [] });
    } catch (error) {
      console.error("Kullanıcı listeleri yüklenirken hata:", error);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    loadUserLists(user?.email);
  }, [user]);

  const addEvent = async (eventData, currentUser) => {
    try {
      const response = await axios.post(`${API_URL}?action=create`, {
        ...eventData,
        organizer_email: currentUser.email
      });
      if (response.data.success) {
        await loadEvents();
        
        // Bildirimi sisteme de kaydedelim
        addNotification(
          'Yeni Etkinlik Oluşturuldu',
          `"${eventData.title}" etkinliği ${eventData.city} şehrinde düzenlenecektir.`,
          'event'
        );
        
        addToast('Etkinlik başarıyla oluşturuldu!', 'success');
        return { success: true, eventId: response.data.eventId };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Etkinlik oluşturulurken sunucu hatası oluştu.' };
    }
  };

  const toggleFavorite = async (eventId, email) => {
    if (!email) {
      addToast('Favorilere eklemek için önce giriş yapmalısınız!', 'error');
      return false;
    }
    try {
      const response = await axios.post(`${API_URL}?action=favorite`, { eventId, email });
      if (response.data.success) {
        await loadUserLists(email);
        addToast(
          response.data.favorited ? 'Etkinlik favorilerinize eklendi!' : 'Etkinlik favorilerinizden çıkarıldı.',
          response.data.favorited ? 'success' : 'info'
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error("Favori işlemi hatası:", error);
      return false;
    }
  };

  const isFavorite = (eventId, email) => {
    if (!email) return false;
    return (favorites[email] || []).includes(eventId);
  };

  const joinEvent = async (eventId, currentUser) => {
    if (!currentUser) {
      addToast('Etkinliğe katılmak için önce giriş yapmalısınız!', 'error');
      return false;
    }

    const event = events.find(e => e.id === eventId);
    if (!event) return false;

    try {
      const response = await axios.post(`${API_URL}?action=join`, { eventId, email: currentUser.email });
      if (response.data.success) {
        await loadEvents();
        await loadUserLists(currentUser.email);

        if (response.data.joined) {
          addToast('Etkinliğe katılım kaydınız başarıyla yapıldı!', 'success');
          addNotification(
            'Katılım Onayı',
            `"${event.title}" etkinliğine katılım kaydınız onaylandı.`,
            'approval'
          );
        } else {
          addToast('Etkinlik katılımınız iptal edildi.', 'info');
          addNotification(
            'Etkinlik Ayrılma Bildirimi',
            `"${event.title}" etkinliğinden ayrıldınız.`,
            'info'
          );
        }
        return true;
      } else {
        addToast(response.data.message || 'Katılım işlemi başarısız.', 'error');
        return false;
      }
    } catch (error) {
      console.error("Katılım işlemi hatası:", error);
      return false;
    }
  };

  const isJoined = (eventId, email) => {
    if (!email) return false;
    return (joinedEvents[email] || []).includes(eventId);
  };

  const getFavoritesCount = (email) => {
    return (favorites[email] || []).length;
  };

  const getJoinedCount = (email) => {
    return (joinedEvents[email] || []).length;
  };

  const updateEvent = async (eventId, updatedData) => {
    try {
      const response = await axios.post(`${API_URL}?action=update`, {
        ...updatedData,
        id: eventId
      });
      if (response.data.success) {
        await loadEvents();
        addToast('Etkinlik başarıyla güncellendi!', 'success');
        return true;
      }
      return false;
    } catch (error) {
      console.error("Etkinlik güncelleme hatası:", error);
      return false;
    }
  };

  const deleteEvent = async (eventId) => {
    try {
      const response = await axios.post(`${API_URL}?action=delete`, { id: eventId });
      if (response.data.success) {
        await loadEvents();
        if (user) {
          await loadUserLists(user.email);
        }
        addToast('Etkinlik başarıyla silindi.', 'info');
        return true;
      }
      return false;
    } catch (error) {
      console.error("Etkinlik silme hatası:", error);
      return false;
    }
  };

  return (
    <EventContext.Provider
      value={{
        events,
        favorites,
        joinedEvents,
        addEvent,
        toggleFavorite,
        isFavorite,
        joinEvent,
        isJoined,
        getFavoritesCount,
        getJoinedCount,
        updateEvent,
        deleteEvent,
      }}
    >
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => useContext(EventContext);
