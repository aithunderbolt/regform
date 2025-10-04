import { FieldConfig } from '../types'

interface FieldEditorProps {
  field: FieldConfig
  onChange: (updates: Partial<FieldConfig>) => void
}

export default function FieldEditor({ field, onChange }: FieldEditorProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Label *
          </label>
          <input
            type="text"
            className="input"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Placeholder
          </label>
          <input
            type="text"
            className="input"
            value={field.placeholder || ''}
            onChange={(e) => onChange({ placeholder: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={field.required}
            onChange={(e) => onChange({ required: e.target.checked })}
            className="w-4 h-4 text-primary-600 rounded"
          />
          <span className="text-sm font-medium text-gray-700">Required</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={field.unique}
            onChange={(e) => onChange({ unique: e.target.checked })}
            className="w-4 h-4 text-primary-600 rounded"
          />
          <span className="text-sm font-medium text-gray-700">Unique</span>
        </label>
      </div>

      {/* Text/Textarea specific options */}
      {(field.field_type === 'text' || field.field_type === 'textarea') && (
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Min Length
            </label>
            <input
              type="number"
              className="input"
              value={field.min_length || ''}
              onChange={(e) => onChange({ min_length: e.target.value ? parseInt(e.target.value) : undefined })}
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Length
            </label>
            <input
              type="number"
              className="input"
              value={field.max_length || ''}
              onChange={(e) => onChange({ max_length: e.target.value ? parseInt(e.target.value) : undefined })}
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Character Type
            </label>
            <select
              className="input"
              value={field.char_type || 'both'}
              onChange={(e) => onChange({ char_type: e.target.value as any })}
            >
              <option value="both">Both</option>
              <option value="english">English Only</option>
              <option value="arabic">Arabic Only</option>
            </select>
          </div>
        </div>
      )}

      {/* File specific options */}
      {field.field_type === 'file' && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max File Size (KB)
            </label>
            <input
              type="number"
              className="input"
              value={field.max_file_size_kb || ''}
              onChange={(e) => onChange({ max_file_size_kb: e.target.value ? parseInt(e.target.value) : undefined })}
              placeholder="e.g., 5000"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Allowed Types (comma separated)
            </label>
            <input
              type="text"
              className="input"
              value={field.allowed_file_types?.join(',') || ''}
              onChange={(e) => onChange({ 
                allowed_file_types: e.target.value ? e.target.value.split(',').map(t => t.trim()) : undefined 
              })}
              placeholder="e.g., .pdf,.jpg,.png"
            />
          </div>
        </div>
      )}

      {/* Select/Radio/Checkbox options */}
      {(field.field_type === 'select' || field.field_type === 'radio' || field.field_type === 'checkbox') && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Options (one per line)
          </label>
          <textarea
            className="input"
            rows={4}
            value={field.options?.join('\n') || ''}
            onChange={(e) => onChange({ 
              options: e.target.value.split('\n')
            })}
            onBlur={(e) => onChange({
              options: e.target.value.split('\n').filter(o => o.trim())
            })}
            placeholder="Option 1&#10;Option 2&#10;Option 3"
          />
        </div>
      )}

      {/* Custom regex validation */}
      <details className="border border-gray-200 rounded-lg p-3">
        <summary className="cursor-pointer text-sm font-medium text-gray-700">
          Advanced: Custom Validation
        </summary>
        <div className="mt-3 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Regex Pattern
            </label>
            <input
              type="text"
              className="input font-mono text-sm"
              value={field.regex_pattern || ''}
              onChange={(e) => onChange({ regex_pattern: e.target.value })}
              placeholder="^[A-Z][a-z]+$"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Error Message
            </label>
            <input
              type="text"
              className="input"
              value={field.regex_error_message || ''}
              onChange={(e) => onChange({ regex_error_message: e.target.value })}
              placeholder="Please enter a valid value"
            />
          </div>
        </div>
      </details>
    </div>
  )
}

