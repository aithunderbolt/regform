import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, FileText, FileSpreadsheet, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { formsApi } from '../api/forms'
import { registrationsApi } from '../api/registrations'
import { Form, Registration } from '../types'
import { format } from 'date-fns'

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading registrations...</p>
        </div>
      </div>
    )
  }

  if (!form) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{form.title}</h1>
              <p className="mt-2 text-gray-600">
                {registrations.length} registration{registrations.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleDownload('csv')}
                className="btn btn-secondary flex items-center gap-2"
              >
                <FileText className="w-5 h-5" />
                CSV
              </button>
              <button
                onClick={() => handleDownload('excel')}
                className="btn btn-primary flex items-center gap-2"
              >
                <FileSpreadsheet className="w-5 h-5" />
                Excel
              </button>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search registrations..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Registrations */}
        {filteredRegistrations.length === 0 ? (
          <div className="card text-center">
            <p className="text-gray-600">
              {registrations.length === 0 ? 'No registrations yet' : 'No results found'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRegistrations.map((reg) => (
              <div key={reg.registration_id} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Submitted: {format(new Date(reg.submitted_at), 'PPpp')}
                    </p>
                    {reg.ip_address && (
                      <p className="text-xs text-gray-400">IP: {reg.ip_address}</p>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 font-mono">
                    {reg.registration_id.substring(0, 8)}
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
                      <div key={field.field_id}>
                        <p className="text-sm font-medium text-gray-700">{field.label}</p>
                        <p className="text-sm text-gray-900 mt-1 break-words">
                          {field.field_type === 'file' && typeof value === 'object' && value.url ? (
                            <a
                              href={value.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-600 hover:underline"
                            >
                              {value.original_name || 'Download File'}
                            </a>
                          ) : (
                            displayValue
                          )}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

