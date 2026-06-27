import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNotifications } from './NotificationContext';

const AuthContext = createContext();

const API_URL = `http://${window.location.hostname}/EventHub/api/auth.php`;

export const AuthProvider = ({ children }) => {
  const { setUserEmail } = useNotifications();

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('eh_current_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [rememberMe, setRememberMe] = useState(() => {
    const saved = localStorage.getItem('eh_remember_me');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    if (user && rememberMe) {
      localStorage.setItem('eh_current_user', JSON.stringify(user));
    } else if (!user) {
      localStorage.removeItem('eh_current_user');
    }
  }, [user, rememberMe]);

  useEffect(() => {
    localStorage.setItem('eh_remember_me', JSON.stringify(rememberMe));
  }, [rememberMe]);

  useEffect(() => {
    setUserEmail(user?.email || null);
  }, [user, setUserEmail]);

  const login = async (email, password, remember = false) => {
    try {
      const response = await axios.post(`${API_URL}?action=login`, { email, password });
      if (response.data.success) {
        setRememberMe(remember);
        setUser(response.data.user);
        if (remember) {
          localStorage.setItem('eh_current_user', JSON.stringify(response.data.user));
        }
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Giriş yapılırken sunucu hatası oluştu.' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${API_URL}?action=register`, userData);
      if (response.data.success) {
        setUser(response.data.user);
        if (rememberMe) {
          localStorage.setItem('eh_current_user', JSON.stringify(response.data.user));
        }
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Kayıt sırasında sunucu hatası oluştu.' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('eh_current_user');
  };

  const updateProfile = async (updatedData) => {
    if (!user) return { success: false, message: 'Giriş yapmış kullanıcı bulunamadı!' };
    try {
      const response = await axios.post(`${API_URL}?action=updateProfile`, {
        ...updatedData,
        email: user.email
      });
      if (response.data.success) {
        setUser(response.data.user);
        if (rememberMe) {
          localStorage.setItem('eh_current_user', JSON.stringify(response.data.user));
        }
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Profil güncellenirken sunucu hatası oluştu.' };
    }
  };

  const updatePassword = async (currentPassword, newPassword) => {
    if (!user) return { success: false, message: 'Giriş yapmış kullanıcı bulunamadı!' };
    try {
      const response = await axios.post(`${API_URL}?action=updatePassword`, {
        email: user.email,
        currentPassword,
        newPassword
      });
      if (response.data.success) {
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Şifre güncellenirken sunucu hatası oluştu.' };
    }
  };

  const deleteAccount = async () => {
    if (!user) return { success: false, message: 'Giriş yapmış kullanıcı bulunamadı!' };
    try {
      const response = await axios.post(`${API_URL}?action=deleteAccount`, { email: user.email });
      if (response.data.success) {
        logout();
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Hesap silinirken sunucu hatası oluştu.' };
    }
  };

  const checkEmailExists = async (email) => {
    if (!email) return false;
    try {
      const response = await axios.post(`${API_URL}?action=checkEmailExists`, { email });
      console.log("checkEmailExists response:", response.data);
      return response.data.exists;
    } catch (error) {
      console.error("checkEmailExists error:", error);
      return false;
    }
  };

  const generateResetToken = async (email) => {
    if (!email) return null;
    try {
      const response = await axios.post(`${API_URL}?action=generateResetToken`, { email });
      console.log("generateResetToken response:", response.data);
      return response.data.success ? response.data.token : null;
    } catch (error) {
      console.error("generateResetToken error:", error);
      return null;
    }
  };

  const verifyResetToken = async (email, token) => {
    if (!email || !token) return false;
    try {
      const response = await axios.post(`${API_URL}?action=verifyResetToken`, { email, token });
      return response.data.valid;
    } catch (error) {
      return false;
    }
  };

  const resetPasswordExternal = async (email, newPassword, token) => {
    try {
      const response = await axios.post(`${API_URL}?action=resetPasswordExternal`, {
        email,
        newPassword,
        token
      });
      if (response.data.success) {
        if (user && user.email.toLowerCase() === email.toLowerCase()) {
          logout();
        }
        return { success: true };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      return { success: false, message: 'Şifre sıfırlanırken sunucu hatası oluştu.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        rememberMe,
        login,
        register,
        logout,
        updateProfile,
        updatePassword,
        deleteAccount,
        setRememberMe,
        checkEmailExists,
        resetPasswordExternal,
        generateResetToken,
        verifyResetToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
