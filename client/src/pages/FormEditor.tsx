import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Plus, Trash2, Upload, GripVertical } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { formsApi } from '../api/forms'
import { filesApi } from '../api/files'
import { FieldConfig } from '../types'
import FieldEditor from '../components/FieldEditor'
import Navbar from '../components/Navbar'

const FIELD_TYPES = [
  { value: 'text', label: 'Text Input', icon: '📝' },
  { value: 'textarea', label: 'Text Area', icon: '📄' },
  { value: 'number', label: 'Number', icon: '🔢' },
  { value: 'email', label: 'Email', icon: '📧' },
  { value: 'date', label: 'Date', icon: '📅' },
  { value: 'select', label: 'Select', icon: '📋' },
  { value: 'radio', label: 'Radio', icon: '🔘' },
  { value: 'checkbox', label: 'Checkbox', icon: '☑️' },
  { value: 'file', label: 'File Upload', icon: '📎' },
]

export default function FormEditor() {
  const { formId } = useParams<{ formId: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [banner, setBanner] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [fields, setFields] = useState<FieldConfig[]>([])
  const [saving, setSaving] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)

  useEffect(() => {
    loadForm()
  }, [formId])

  const loadForm = async () => {
    if (!formId) return
    
    try {
      setLoading(true)
      const form = await formsApi.get(formId)
      setTitle(form.title)
      setDescription(form.description || '')
      setBanner(form.banner || '')
      setIsActive(form.is_active)
      setStartDate(form.start_date ? form.start_date.slice(0, 16) : '')
      setEndDate(form.end_date ? form.end_date.slice(0, 16) : '')
      setFields(form.fields)
    } catch (error) {
      toast.error('Failed to load form')
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const addField = (fieldType: string) => {
    const newField: FieldConfig = {
      field_id: crypto.randomUUID(),
      field_type: fieldType as any,
      label: `New ${fieldType} field`,
      required: false,
      unique: false,
      order: fields.length,
    }
    setFields([...fields, newField])
  }

  const updateField = (fieldId: string, updates: Partial<FieldConfig>) => {
    setFields(fields.map(f => f.field_id === fieldId ? { ...f, ...updates } : f))
  }

  const removeField = (fieldId: string) => {
    setFields(fields.filter(f => f.field_id !== fieldId))
  }

  const moveField = (index: number, direction: 'up' | 'down') => {
    const newFields = [...fields]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    
    if (targetIndex < 0 || targetIndex >= fields.length) return
    
    [newFields[index], newFields[targetIndex]] = [newFields[targetIndex], newFields[index]]
    
    newFields.forEach((field, idx) => {
      field.order = idx
    })
    
    setFields(newFields)
  }

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingBanner(true)
      const result = await filesApi.uploadBanner(file)
      setBanner(result.url)
      toast.success('Banner uploaded successfully')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to upload banner')
    } finally {
      setUploadingBanner(false)
    }
  }

  const handleSave = async () => {
    if (!formId) return
    
    if (!title.trim()) {
      toast.error('Please enter a form title')
      return
    }

    if (fields.length === 0) {
      toast.error('Please add at least one field')
      return
    }

    try {
      setSaving(true)
      await formsApi.update(formId, {
        title,
        description,
        banner,
        fields,
        is_active: isActive,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      })
      toast.success('Form updated successfully')
      navigate('/')
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to update form')
    } finally {
      setSaving(false)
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
          <p className="text-gray-600 dark:text-gray-400">Loading form...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          <h1 className="text-4xl font-bold gradient-text">Edit Form</h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card mb-6"
        >
          <h2 className="text-2xl font-semibold mb-6 gradient-text">Form Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Form Title *
              </label>
              <input
                type="text"
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                className="input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Banner Image
              </label>
              {banner && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-3 relative overflow-hidden rounded-xl"
                >
                  <img src={banner} alt="Banner" className="h-40 w-full object-cover" />
                  <motion.button
                    onClick={() => setBanner('')}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg backdrop-blur-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              )}
              <label className="btn btn-secondary cursor-pointer inline-flex items-center gap-2">
                <Upload className="w-4 h-4" />
                {uploadingBanner ? 'Uploading...' : 'Upload Banner'}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleBannerUpload}
                  disabled={uploadingBanner}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Start Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Form becomes active on this date</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  End Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  className="input"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Form closes on this date</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/30 dark:bg-gray-700/30 rounded-xl backdrop-blur-sm">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Form is active (manual control)
              </label>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card mb-6"
        >
          <h2 className="text-2xl font-semibold mb-6 gradient-text">Add Fields</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {FIELD_TYPES.map((type) => (
              <motion.button
                key={type.value}
                onClick={() => addField(type.value)}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="btn btn-secondary text-sm flex flex-col items-center justify-center gap-2 py-4 h-auto group relative overflow-hidden"
              >
                <span className="text-2xl">{type.icon}</span>
                <span className="text-xs font-medium">{type.label}</span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                  layoutId={`hover-${type.value}`}
                />
              </motion.button>
            ))}
          </div>
        </motion.div>

        <AnimatePresence>
          {fields.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 mb-6"
            >
              {fields.map((field, index) => (
                <motion.div
                  key={field.field_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="card"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col gap-1 pt-2">
                      <motion.button
                        onClick={() => moveField(index, 'up')}
                        disabled={index === 0}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        className="text-gray-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-gray-400 transition-colors"
                      >
                        ▲
                      </motion.button>
                      <GripVertical className="w-5 h-5 text-gray-400" />
                      <motion.button
                        onClick={() => moveField(index, 'down')}
                        disabled={index === fields.length - 1}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        className="text-gray-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-gray-400 transition-colors"
                      >
                        ▼
                      </motion.button>
                    </div>
                    
                    <div className="flex-1">
                      <FieldEditor field={field} onChange={(updates) => updateField(field.field_id, updates)} />
                    </div>

                    <motion.button
                      onClick={() => removeField(field.field_id)}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      whileTap={{ scale: 0.9 }}
                      className="btn btn-danger p-2 mt-2"
                      title="Remove field"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-end gap-4 sticky bottom-4"
        >
          <motion.button
            onClick={() => navigate('/')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn btn-secondary"
          >
            Cancel
          </motion.button>
          <motion.button
            onClick={handleSave}
            disabled={saving}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn btn-primary flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Update Form'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}
