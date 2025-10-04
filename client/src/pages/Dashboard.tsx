import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Copy, Edit, Trash2, Users, ExternalLink, Calendar, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { formsApi } from '../api/forms'
import { Form } from '../types'
import { format, parseISO, isBefore, isAfter } from 'date-fns'

export default function Dashboard() {
  const navigate = useNavigate()
  const [forms, setForms] = useState<Form[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterActive, setFilterActive] = useState<boolean | undefined>(undefined)

  useEffect(() => {
    loadForms()
  }, [search, filterActive])

  const loadForms = async () => {
    try {
      setLoading(true)
      const data = await formsApi.list({ search, is_active: filterActive })
      setForms(data)
    } catch (error: any) {
      toast.error('Failed to load forms')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDuplicate = async (formId: string) => {
    try {
      await formsApi.duplicate(formId)
      toast.success('Form duplicated successfully')
      loadForms()
    } catch (error) {
      toast.error('Failed to duplicate form')
    }
  }

  const handleDelete = async (formId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
      return
    }

    try {
      await formsApi.delete(formId)
      toast.success('Form deleted successfully')
      loadForms()
    } catch (error) {
      toast.error('Failed to delete form')
    }
  }

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link)
    toast.success('Link copied to clipboard')
  }

  const getFormStatus = (form: Form) => {
    const now = new Date()
    
    if (!form.is_active) {
      return { status: 'inactive', label: 'Inactive', color: 'bg-gray-100 text-gray-800' }
    }
    
    try {
      if (form.start_date) {
        const startDate = parseISO(form.start_date)
        if (isBefore(now, startDate)) {
          return { status: 'scheduled', label: 'Scheduled', color: 'bg-blue-100 text-blue-800' }
        }
      }
      
      if (form.end_date) {
        const endDate = parseISO(form.end_date)
        if (isAfter(now, endDate)) {
          return { status: 'closed', label: 'Closed', color: 'bg-red-100 text-red-800' }
        }
      }
    } catch (error) {
      console.error('Error parsing dates:', error)
    }
    
    return { status: 'active', label: 'Active', color: 'bg-green-100 text-green-800' }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Registration Forms</h1>
          <p className="mt-2 text-gray-600">Create and manage dynamic registration forms</p>
        </div>

        {/* Toolbar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex-1 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search forms..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <select
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={filterActive === undefined ? 'all' : filterActive ? 'active' : 'inactive'}
                onChange={(e) => {
                  const value = e.target.value
                  setFilterActive(value === 'all' ? undefined : value === 'active')
                }}
              >
                <option value="all">All Forms</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <button
                onClick={() => navigate('/forms/new')}
                className="btn btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Form
              </button>
            </div>
          </div>
        </div>

        {/* Forms Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Loading forms...</p>
          </div>
        ) : forms.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <p className="text-gray-600 mb-4">No forms found</p>
            <button
              onClick={() => navigate('/forms/new')}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Your First Form
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forms.map((form) => {
              const formStatus = getFormStatus(form)
              
              return (
                <div
                  key={form.form_id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  {form.banner && (
                    <img
                      src={form.banner}
                      alt={form.title}
                      className="w-full h-32 object-cover"
                    />
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 flex-1">
                        {form.title}
                      </h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${formStatus.color}`}>
                        {formStatus.label}
                      </span>
                    </div>

                  {form.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {form.description}
                    </p>
                  )}

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{form.registration_count}</span>
                      </div>
                      <div>
                        {format(new Date(form.created_at), 'MMM d, yyyy')}
                      </div>
                    </div>
                    
                    {(form.start_date || form.end_date) && (
                      <div className="flex items-start gap-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
                        <Clock className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        <div className="space-y-1">
                          {form.start_date && (
                            <div>
                              <span className="font-medium">Opens:</span>{' '}
                              {(() => {
                                try {
                                  return format(parseISO(form.start_date), 'MMM d, yyyy h:mm a')
                                } catch {
                                  return form.start_date
                                }
                              })()}
                            </div>
                          )}
                          {form.end_date && (
                            <div>
                              <span className="font-medium">Closes:</span>{' '}
                              {(() => {
                                try {
                                  return format(parseISO(form.end_date), 'MMM d, yyyy h:mm a')
                                } catch {
                                  return form.end_date
                                }
                              })()}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => navigate(`/forms/${form.form_id}/registrations`)}
                      className="flex-1 btn btn-secondary text-sm flex items-center justify-center gap-1"
                    >
                      <Users className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/forms/${form.form_id}/edit`)}
                      className="btn btn-secondary text-sm p-2"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDuplicate(form.form_id)}
                      className="btn btn-secondary text-sm p-2"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => copyLink(form.public_link)}
                      className="btn btn-secondary text-sm p-2"
                      title="Copy Link"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(form.form_id, form.title)}
                      className="btn btn-danger text-sm p-2"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

