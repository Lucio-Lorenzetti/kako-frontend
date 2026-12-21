import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Tras publicar una version nueva, una pestaña vieja puede pedir archivos que ya
// no existen: se recarga una vez para tomar la version actual.
window.addEventListener('vite:preloadError', (e) => {
  if (sessionStorage.getItem('recargada')) return
  sessionStorage.setItem('recargada', '1')
  e.preventDefault()
  window.location.reload()
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
