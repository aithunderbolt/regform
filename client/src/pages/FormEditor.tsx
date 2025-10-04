import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Plus, Trash2, Upload, GripVertical } from 'lucide-react'
import toast from 'react-hot-toast'
import { formsApi } from '../api/forms'
import { filesApi } from '../api/files'
import { FieldConfig } from '../types'
import FieldEditor from '../components/FieldEditor'

const FIELD_TYPES = [
  { value: 'text', label: 'Text Input' },
  { value: 'textarea', label: 'Text Area' },
  { value: 'number', label: 'Number' },
  { value: 'email', label: 'Email' },
  { value: 'date', label: 'Date' },
  { value: 'select', label: 'Select Dropdown' },
  { value: 'radio', label: 'Radio Buttons' },
  { value: 'checkbox', label: 'Checkboxes' },
  { value: 'file', label: 'File Upload' },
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading form...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Form</h1>
        </div>

        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Form Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Banner Image
              </label>
              {banner && (
                <div className="mb-2">
                  <img src={banner} alt="Banner" className="h-32 w-full object-cover rounded-lg" />
                </div>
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">Form becomes active on this date</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  className="input"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">Form closes on this date</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-primary-600 rounded"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                Form is active (manual control)
              </label>
            </div>
          </div>
        </div>

        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Add Fields</h2>
          <div className="flex flex-wrap gap-2">
            {FIELD_TYPES.map((type) => (
              <button
                key={type.value}
                onClick={() => addField(type.value)}
                className="btn btn-secondary text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {fields.length > 0 && (
          <div className="space-y-4 mb-6">
            {fields.map((field, index) => (
              <div key={field.field_id} className="card">
                <div className="flex items-start gap-4">
                  <div className="flex flex-col gap-1 pt-2">
                    <button
                      onClick={() => moveField(index, 'up')}
                      disabled={index === 0}
                      className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                    >
                      ▲
                    </button>
                    <GripVertical className="w-5 h-5 text-gray-400" />
                    <button
                      onClick={() => moveField(index, 'down')}
                      disabled={index === fields.length - 1}
                      className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                    >
                      ▼
                    </button>
                  </div>
                  
                  <div className="flex-1">
                    <FieldEditor field={field} onChange={(updates) => updateField(field.field_id, updates)} />
                  </div>

                  <button
                    onClick={() => removeField(field.field_id)}
                    className="btn btn-danger p-2 mt-2"
                    title="Remove field"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-4">
          <button
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Update Form'}
          </button>
        </div>
      </div>
    </div>
  )
}

