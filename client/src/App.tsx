import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Dashboard from './pages/Dashboard'
import FormBuilder from './pages/FormBuilder'
import FormEditor from './pages/FormEditor'
import RegistrationForm from './pages/RegistrationForm'
import ViewRegistrations from './pages/ViewRegistrations'

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/forms/new" element={<FormBuilder />} />
        <Route path="/forms/:formId/edit" element={<FormEditor />} />
        <Route path="/forms/:formId/registrations" element={<ViewRegistrations />} />
        <Route path="/register/:formId" element={<RegistrationForm />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

