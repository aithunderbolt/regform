import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Send, CheckCircle, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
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
            className="input"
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
          <div className="space-y-2">
            {field.options?.map((option) => (
              <label key={option} className="flex items-center gap-2">
                <input
                  type="radio"
                  {...register(field.field_id, { required: field.required ? `${field.label} is required` : false })}
                  value={option}
                  className="w-4 h-4 text-primary-600"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        )

      case 'checkbox':
        return (
          <div className="space-y-2">
            {field.options?.map((option) => (
              <label key={option} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  {...register(field.field_id)}
                  value={option}
                  className="w-4 h-4 text-primary-600 rounded"
                />
                <span>{option}</span>
              </label>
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
              <p className="text-xs text-gray-500 mt-1">
                Max size: {field.max_file_size_kb}KB
              </p>
            )}
            {field.allowed_file_types && (
              <p className="text-xs text-gray-500">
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading form...</p>
        </div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600">Form not found</p>
        </div>
      </div>
    )
  }

  if (!form.is_active) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center card max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Form Closed</h2>
          <p className="text-gray-600">This form is no longer accepting registrations.</p>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center card max-w-md">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
          <p className="text-gray-600">Your registration has been submitted successfully.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {form.banner && (
          <img
            src={form.banner}
            alt={form.title}
            className="w-full h-48 object-cover rounded-lg mb-6"
          />
        )}

        <div className="card">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{form.title}</h1>
          {form.description && (
            <p className="text-gray-600 mb-6">{form.description}</p>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {form.fields.map((field) => (
              <div key={field.field_id}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                {renderField(field)}
                {errors[field.field_id] && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors[field.field_id]?.message as string}
                  </p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn btn-primary flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              {submitting ? 'Submitting...' : 'Submit Registration'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

