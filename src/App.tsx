import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CookieBanner } from './components/CookieBanner'
import { Footer } from './components/Footer'
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton'
import { Header } from './components/Header'
import { HomePage } from './pages/HomePage'
import { PrivacyPage } from './pages/PrivacyPage'
import { BookingPage } from './pages/BookingPage'

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/reservar" element={<BookingPage />} />
        <Route path="/privacidad" element={<PrivacyPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <FloatingWhatsAppButton />
      <Footer />
      <CookieBanner />
    </BrowserRouter>
  )
}

export default App
