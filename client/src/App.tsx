import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './contexts/ThemeContext'
import Dashboard from './pages/Dashboard'
import FormBuilder from './pages/FormBuilder'
import FormEditor from './pages/FormEditor'
import RegistrationForm from './pages/RegistrationForm'
import ViewRegistrations from './pages/ViewRegistrations'

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Toaster 
          position="top-right"
          toastOptions={{
            className: 'backdrop-blur-xl',
            style: {
              background: 'rgba(255, 255, 255, 0.9)',
              color: '#1f2937',
              borderRadius: '1rem',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.2)',
            },
          }}
        />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/forms/new" element={<FormBuilder />} />
          <Route path="/forms/:formId/edit" element={<FormEditor />} />
          <Route path="/forms/:formId/registrations" element={<ViewRegistrations />} />
          <Route path="/register/:formId" element={<RegistrationForm />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App

