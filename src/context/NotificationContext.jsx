import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const NotificationContext = createContext();

const API_URL = `http://${window.location.hostname}/EventHub/api/notifications.php`;

export const NotificationProvider = ({ children }) => {
  const [userEmail, setUserEmail] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  // Sunucudan bildirimleri yükle
  const loadNotifications = async (email) => {
    if (!email) {
      setNotifications([]);
      return;
    }
    try {
      const response = await axios.get(`${API_URL}?action=list&email=${encodeURIComponent(email)}`);
      if (response.data.success) {
        setNotifications(response.data.notifications);
      }
    } catch (error) {
      console.error("Bildirimler yüklenirken hata:", error);
    }
  };

  useEffect(() => {
    loadNotifications(userEmail);
  }, [userEmail]);

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const addNotification = async (title, content, type = 'info', targetEmail = null) => {
    const email = targetEmail || userEmail;
    
    // UI'da anında görünmesi için local state'e ekleyelim
    const newNotif = {
      id: Date.now(),
      title,
      content,
      type,
      date: new Date().toISOString(),
      isRead: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
    addToast(`${title}: ${content.substring(0, 30)}...`, 'info');

    // Sunucu veritabanına ekle
    if (email) {
      try {
        await axios.post(`${API_URL}?action=add`, {
          email,
          title,
          content,
          type
        });
        await loadNotifications(email);
      } catch (error) {
        console.error("Sunucuya bildirim kaydedilirken hata:", error);
      }
    }
  };

  const markAsRead = async (id) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
    );
    try {
      await axios.post(`${API_URL}?action=markRead`, { id });
    } catch (error) {
      console.error("Bildirim işaretlenirken hata:", error);
    }
  };

  const markAllAsRead = async () => {
    if (!userEmail) return;
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    addToast('Tüm bildirimler okundu olarak işaretlendi', 'success');
    try {
      await axios.post(`${API_URL}?action=markAllRead`, { email: userEmail });
    } catch (error) {
      console.error("Tüm bildirimler işaretlenirken hata:", error);
    }
  };

  const deleteNotification = async (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    addToast('Bildirim silindi', 'info');
    try {
      await axios.post(`${API_URL}?action=delete`, { id });
    } catch (error) {
      console.error("Bildirim silinirken hata:", error);
    }
  };

  const clearNotifications = async () => {
    if (!userEmail) return;
    setNotifications([]);
    addToast('Tüm bildirimler temizlendi', 'info');
    try {
      await axios.post(`${API_URL}?action=clearAll`, { email: userEmail });
    } catch (error) {
      console.error("Bildirimler temizlenirken hata:", error);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        toasts,
        addToast,
        removeToast,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearNotifications,
        setUserEmail,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
