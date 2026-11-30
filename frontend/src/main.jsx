import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import {AuthProvider} from './AuthProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
        <AuthProvider>
            <Header />
              <App />
            <Footer />
        </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
