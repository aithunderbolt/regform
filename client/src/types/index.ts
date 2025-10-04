export interface FieldConfig {
  field_id: string
  field_type: 'text' | 'number' | 'email' | 'date' | 'file' | 'textarea' | 'select' | 'checkbox' | 'radio'
  label: string
  placeholder?: string
  required: boolean
  regex_pattern?: string
  regex_error_message?: string
  unique: boolean
  char_type?: 'english' | 'arabic' | 'both'
  max_length?: number
  min_length?: number
  max_file_size_kb?: number
  allowed_file_types?: string[]
  options?: string[]
  order: number
}

export interface Form {
  form_id: string
  title: string
  description?: string
  banner?: string
  fields: FieldConfig[]
  is_active: boolean
  start_date?: string
  end_date?: string
  created_at: string
  updated_at: string
  public_link: string
  registration_count: number
}

export interface FormCreate {
  title: string
  description?: string
  banner?: string
  fields: FieldConfig[]
  is_active: boolean
  start_date?: string
  end_date?: string
}

export interface FormUpdate {
  title?: string
  description?: string
  banner?: string
  fields?: FieldConfig[]
  is_active?: boolean
  start_date?: string
  end_date?: string
}

export interface Registration {
  registration_id: string
  form_id: string
  data: Record<string, any>
  submitted_at: string
  ip_address?: string
}

