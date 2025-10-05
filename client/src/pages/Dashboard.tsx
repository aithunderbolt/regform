import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Copy, Edit, Trash2, Users, ExternalLink, Calendar, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { formsApi } from '../api/forms'
import { Form } from '../types'
import { format, parseISO, isBefore, isAfter } from 'date-fns'
import Navbar from '../components/Navbar'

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
      return { 
        status: 'inactive', 
        label: 'Inactive', 
        color: 'bg-gray-500/20 text-gray-700 dark:text-gray-300 border border-gray-500/30' 
      }
    }
    
    try {
      if (form.start_date) {
        const startDate = parseISO(form.start_date)
        if (isBefore(now, startDate)) {
          return { 
            status: 'scheduled', 
            label: 'Scheduled', 
            color: 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30' 
          }
        }
      }
      
      if (form.end_date) {
        const endDate = parseISO(form.end_date)
        if (isAfter(now, endDate)) {
          return { 
            status: 'closed', 
            label: 'Closed', 
            color: 'bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/30' 
          }
        }
      }
    } catch (error) {
      console.error('Error parsing dates:', error)
    }
    
    return { 
      status: 'active', 
      label: 'Active', 
      color: 'bg-green-500/20 text-green-700 dark:text-green-300 border border-green-500/30' 
    }
  }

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
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold gradient-text mb-2">Registration Forms</h1>
          <p className="text-gray-600 dark:text-gray-400">Create and manage dynamic registration forms</p>
        </motion.div>

        {/* Toolbar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="card mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex-1 w-full sm:w-auto relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-hover:text-indigo-500" />
              <input
                type="text"
                placeholder="Search forms..."
                className="w-full pl-12 pr-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50 rounded-xl backdrop-blur-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 text-gray-900 dark:text-gray-100 placeholder:text-gray-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex gap-3">
              <select
                className="px-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50 rounded-xl backdrop-blur-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 text-gray-900 dark:text-gray-100"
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

              <motion.button
                onClick={() => navigate('/forms/new')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Form
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Forms Grid */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading forms...</p>
          </motion.div>
        ) : forms.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 card"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <Plus className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-6 text-lg">No forms found</p>
            <motion.button
              onClick={() => navigate('/forms/new')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Your First Form
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {forms.map((form) => {
                const formStatus = getFormStatus(form)
                
                return (
                  <motion.div
                    key={form.form_id}
                    variants={cardVariants}
                    layout
                    whileHover={{ y: -8, transition: { duration: 0.2 } }}
                    className="glass-card overflow-hidden group"
                  >
                    {form.banner && (
                      <div className="relative -mx-6 -mt-6 mb-4 h-40 overflow-hidden">
                        <motion.img
                          src={form.banner}
                          alt={form.title}
                          className="w-full h-full object-cover"
                          whileHover={{ scale: 1.1 }}
                          transition={{ duration: 0.3 }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      </div>
                    )}
                    
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex-1 line-clamp-2">
                          {form.title}
                        </h3>
                        <span className={`px-3 py-1 text-xs font-medium rounded-full backdrop-blur-lg ${formStatus.color}`}>
                          {formStatus.label}
                        </span>
                      </div>

                      {form.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {form.description}
                        </p>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            <span className="font-medium">{form.registration_count}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{format(new Date(form.created_at), 'MMM d, yyyy')}</span>
                          </div>
                        </div>
                        
                        {(form.start_date || form.end_date) && (
                          <div className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400 bg-white/30 dark:bg-gray-700/30 p-3 rounded-lg backdrop-blur-sm">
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

                      <div className="flex flex-wrap gap-2 pt-2">
                        <motion.button
                          onClick={() => navigate(`/forms/${form.form_id}/registrations`)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex-1 btn btn-secondary text-sm flex items-center justify-center gap-1"
                        >
                          <Users className="w-4 h-4" />
                          View
                        </motion.button>
                        <motion.button
                          onClick={() => navigate(`/forms/${form.form_id}/edit`)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="btn btn-secondary text-sm p-2"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          onClick={() => handleDuplicate(form.form_id)}
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          whileTap={{ scale: 0.9 }}
                          className="btn btn-secondary text-sm p-2"
                          title="Duplicate"
                        >
                          <Copy className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          onClick={() => copyLink(form.public_link)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="btn btn-secondary text-sm p-2"
                          title="Copy Link"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          onClick={() => handleDelete(form.form_id, form.title)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="btn btn-danger text-sm p-2"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  )
}
