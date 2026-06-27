import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Eski Local Storage veritabanı çöplerini temizliyoruz (artık MySQL kullanıldığı için)
const legacyKeys = ['eh_registered_users', 'eh_events', 'eh_favorites', 'eh_joined_events', 'notifications'];
legacyKeys.forEach(key => localStorage.removeItem(key));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
