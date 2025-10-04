import api from './client'
import { Form, FormCreate, FormUpdate } from '../types'

export const formsApi = {
  // Get all forms
  list: async (params?: { search?: string; is_active?: boolean }) => {
    const { data } = await api.get<Form[]>('/forms/', { params })
    return data
  },

  // Get form by ID
  get: async (formId: string) => {
    const { data } = await api.get<Form>(`/forms/${formId}`)
    return data
  },

  // Create new form
  create: async (form: FormCreate) => {
    const { data } = await api.post<Form>('/forms/create', form)
    return data
  },

  // Update form
  update: async (formId: string, form: FormUpdate) => {
    const { data } = await api.put<Form>(`/forms/${formId}`, form)
    return data
  },

  // Duplicate form
  duplicate: async (formId: string) => {
    const { data } = await api.post<Form>(`/forms/${formId}/duplicate`)
    return data
  },

  // Delete form
  delete: async (formId: string) => {
    const { data } = await api.delete(`/forms/${formId}`)
    return data
  },
}

