import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Send, CheckCircle, Upload, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { formsApi } from '../api/forms'
import { registrationsApi } from '../api/registrations'
import { filesApi } from '../api/files'
import { Form, FieldConfig } from '../types'

export default function RegistrationForm() {
  const { formId } = useParams<{ formId: string }>()
  const [form, setForm] = useState<Form | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({})
  const { register, handleSubmit, formState: { errors }, setValue } = useForm()

  useEffect(() => {
    loadForm()
  }, [formId])

  const loadForm = async () => {
    if (!formId) return

    try {
      setLoading(true)
      const data = await formsApi.get(formId)
      setForm(data)
    } catch (error) {
      toast.error('Form not found')
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (file: File, field: FieldConfig) => {
    if (!formId) return null

    try {
      setUploadingFiles(prev => ({ ...prev, [field.field_id]: true }))
      
      const result = await filesApi.uploadFieldFile(
        file,
        formId,
        field.field_id,
        field.max_file_size_kb,
        field.allowed_file_types?.join(',')
      )
      
      setValue(field.field_id, result)
      toast.success('File uploaded successfully')
      return result
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to upload file')
      return null
    } finally {
      setUploadingFiles(prev => ({ ...prev, [field.field_id]: false }))
    }
  }

  const onSubmit = async (data: any) => {
    if (!formId) return

    try {
      setSubmitting(true)
      await registrationsApi.submit(formId, data)
      setSubmitted(true)
      toast.success('Registration submitted successfully!')
    } catch (error: any) {
      const detail = error.response?.data?.detail
      if (typeof detail === 'object' && detail.errors) {
        Object.values(detail.errors).forEach((err: any) => {
          toast.error(err)
        })
      } else {
        toast.error(detail || 'Failed to submit registration')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const renderField = (field: FieldConfig) => {
    const errorMessage = errors[field.field_id]?.message as string

    switch (field.field_type) {
      case 'textarea':
        return (
          <textarea
            {...register(field.field_id, { required: field.required ? `${field.label} is required` : false })}
            className="input min-h-[120px]"
            placeholder={field.placeholder}
            rows={4}
          />
        )

      case 'select':
        return (
          <select
            {...register(field.field_id, { required: field.required ? `${field.label} is required` : false })}
            className="input"
          >
            <option value="">Select an option...</option>
            {field.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )

      case 'radio':
        return (
          <div className="space-y-3">
            {field.options?.map((option) => (
              <motion.label
                key={option}
                whileHover={{ x: 2 }}
                className="flex items-center gap-3 p-3 bg-white/30 dark:bg-gray-700/30 rounded-lg cursor-pointer hover:bg-white/50 dark:hover:bg-gray-700/50 transition-all backdrop-blur-sm"
              >
                <input
                  type="radio"
                  {...register(field.field_id, { required: field.required ? `${field.label} is required` : false })}
                  value={option}
                  className="w-5 h-5 text-indigo-600"
                />
                <span className="text-gray-900 dark:text-gray-100">{option}</span>
              </motion.label>
            ))}
          </div>
        )

      case 'checkbox':
        return (
          <div className="space-y-3">
            {field.options?.map((option) => (
              <motion.label
                key={option}
                whileHover={{ x: 2 }}
                className="flex items-center gap-3 p-3 bg-white/30 dark:bg-gray-700/30 rounded-lg cursor-pointer hover:bg-white/50 dark:hover:bg-gray-700/50 transition-all backdrop-blur-sm"
              >
                <input
                  type="checkbox"
                  {...register(field.field_id)}
                  value={option}
                  className="w-5 h-5 text-indigo-600 rounded"
                />
                <span className="text-gray-900 dark:text-gray-100">{option}</span>
              </motion.label>
            ))}
          </div>
        )

      case 'file':
        return (
          <div>
            <label className="btn btn-secondary cursor-pointer inline-flex items-center gap-2">
              <Upload className="w-4 h-4" />
              {uploadingFiles[field.field_id] ? 'Uploading...' : 'Choose File'}
              <input
                type="file"
                className="hidden"
                accept={field.allowed_file_types?.join(',')}
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    await handleFileUpload(file, field)
                  }
                }}
                disabled={uploadingFiles[field.field_id]}
              />
            </label>
            {field.max_file_size_kb && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Max size: {field.max_file_size_kb}KB
              </p>
            )}
            {field.allowed_file_types && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Allowed: {field.allowed_file_types.join(', ')}
              </p>
            )}
          </div>
        )

      default:
        return (
          <input
            type={field.field_type}
            {...register(field.field_id, { required: field.required ? `${field.label} is required` : false })}
            className="input"
            placeholder={field.placeholder}
          />
        )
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

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center card max-w-md"
        >
          <p className="text-xl text-gray-600 dark:text-gray-400">Form not found</p>
        </motion.div>
      </div>
    )
  }

  if (!form.is_active) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center card max-w-md"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-500/20 via-pink-500/20 to-orange-500/20 flex items-center justify-center">
            <span className="text-4xl">🔒</span>
          </div>
          <h2 className="text-2xl font-bold gradient-text mb-2">Form Closed</h2>
          <p className="text-gray-600 dark:text-gray-400">This form is no longer accepting registrations.</p>
        </motion.div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="text-center card max-w-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-teal-500/20 flex items-center justify-center"
          >
            <CheckCircle className="w-16 h-16 text-green-500" />
          </motion.div>
          <h2 className="text-3xl font-bold gradient-text mb-3">Thank You!</h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Your registration has been submitted successfully.</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <AnimatePresence>
          {form.banner && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative mb-8 overflow-hidden rounded-2xl"
            >
              <img
                src={form.banner}
                alt={form.title}
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl font-bold text-white drop-shadow-lg"
                >
                  {form.title}
                </motion.h1>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          {!form.banner && (
            <div className="mb-6">
              <h1 className="text-4xl font-bold gradient-text mb-3 flex items-center gap-3">
                <Sparkles className="w-8 h-8 text-indigo-500" />
                {form.title}
              </h1>
              {form.description && (
                <p className="text-gray-600 dark:text-gray-400 text-lg">{form.description}</p>
              )}
            </div>
          )}

          {form.banner && form.description && (
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">{form.description}</p>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {form.fields.map((field, index) => (
              <motion.div
                key={field.field_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * index }}
              >
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                {renderField(field)}
                <AnimatePresence>
                  {errors[field.field_id] && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-sm text-red-600 dark:text-red-400 mt-2"
                    >
                      {errors[field.field_id]?.message as string}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}

            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full btn btn-primary flex items-center justify-center gap-2 py-4 text-lg"
            >
              <Send className="w-5 h-5" />
              {submitting ? 'Submitting...' : 'Submit Registration'}
            </motion.button>
          </form>
        </motion.div>

        {/* Decorative Elements */}
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-20 -left-20 w-96 h-96 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
            className="absolute bottom-20 -right-20 w-96 h-96 bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-full blur-3xl"
          />
        </div>
      </div>
    </div>
  )
}
