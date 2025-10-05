import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, FileText, FileSpreadsheet, Search, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { formsApi } from '../api/forms'
import { registrationsApi } from '../api/registrations'
import { Form, Registration } from '../types'
import { format } from 'date-fns'
import Navbar from '../components/Navbar'

export default function ViewRegistrations() {
  const { formId } = useParams<{ formId: string }>()
  const navigate = useNavigate()
  const [form, setForm] = useState<Form | null>(null)
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadData()
  }, [formId])

  const loadData = async () => {
    if (!formId) return

    try {
      setLoading(true)
      const [formData, regsData] = await Promise.all([
        formsApi.get(formId),
        registrationsApi.list(formId),
      ])
      setForm(formData)
      setRegistrations(regsData)
    } catch (error) {
      toast.error('Failed to load data')
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (format: 'csv' | 'excel') => {
    if (!formId) return

    try {
      const blob = format === 'csv' 
        ? await registrationsApi.downloadCsv(formId)
        : await registrationsApi.downloadExcel(formId)
      
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `registrations_${formId}.${format === 'csv' ? 'csv' : 'xlsx'}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      toast.success('Download started')
    } catch (error) {
      toast.error('Failed to download')
    }
  }

  const filteredRegistrations = registrations.filter((reg) => {
    if (!search) return true
    
    const searchLower = search.toLowerCase()
    return Object.values(reg.data).some((value) => {
      if (typeof value === 'string') {
        return value.toLowerCase().includes(searchLower)
      }
      return false
    })
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading registrations...</p>
        </motion.div>
      </div>
    )
  }

  if (!form) {
    return null
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <motion.button
            onClick={() => navigate('/')}
            whileHover={{ x: -5 }}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </motion.button>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">{form.title}</h1>
              <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <User className="w-4 h-4" />
                {registrations.length} registration{registrations.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex gap-3">
              <motion.button
                onClick={() => handleDownload('csv')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn btn-secondary flex items-center gap-2"
              >
                <FileText className="w-5 h-5" />
                CSV
              </motion.button>
              <motion.button
                onClick={() => handleDownload('excel')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn btn-primary flex items-center gap-2"
              >
                <FileSpreadsheet className="w-5 h-5" />
                Excel
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card mb-8"
        >
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-hover:text-indigo-500" />
            <input
              type="text"
              placeholder="Search registrations..."
              className="w-full pl-12 pr-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50 rounded-xl backdrop-blur-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 text-gray-900 dark:text-gray-100 placeholder:text-gray-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </motion.div>

        {/* Registrations */}
        {filteredRegistrations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card text-center py-12"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-gray-500/20 via-gray-400/20 to-gray-500/20 flex items-center justify-center">
              <User className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              {registrations.length === 0 ? 'No registrations yet' : 'No results found'}
            </p>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <AnimatePresence>
              {filteredRegistrations.map((reg) => (
                <motion.div
                  key={reg.registration_id}
                  variants={cardVariants}
                  layout
                  whileHover={{ scale: 1.01 }}
                  className="glass-card"
                >
                  <div className="flex items-start justify-between mb-6 pb-4 border-b border-gray-200/50 dark:border-gray-700/50">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                        {format(new Date(reg.submitted_at), 'PPpp')}
                      </p>
                      {reg.ip_address && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">IP: {reg.ip_address}</p>
                      )}
                    </div>
                    <span className="text-xs font-mono text-gray-400 px-3 py-1 bg-white/30 dark:bg-gray-700/30 rounded-lg backdrop-blur-sm">
                      #{reg.registration_id.substring(0, 8)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {form.fields.map((field) => {
                      const value = reg.data[field.field_id]
                      
                      if (value === undefined || value === null || value === '') {
                        return null
                      }

                      let displayValue: string
                      if (Array.isArray(value)) {
                        displayValue = value.join(', ')
                      } else if (typeof value === 'object') {
                        displayValue = value.url || value.filename || JSON.stringify(value)
                      } else {
                        displayValue = String(value)
                      }

                      return (
                        <motion.div
                          key={field.field_id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3 bg-white/30 dark:bg-gray-700/30 rounded-lg backdrop-blur-sm"
                        >
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">
                            {field.label}
                          </p>
                          <p className="text-sm text-gray-900 dark:text-gray-100 font-medium break-words">
                            {field.field_type === 'file' && typeof value === 'object' && value.url ? (
                              <a
                                href={value.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" />
                                {value.original_name || 'Download File'}
                              </a>
                            ) : (
                              displayValue
                            )}
                          </p>
                        </motion.div>
                      )
                    })}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  )
}
