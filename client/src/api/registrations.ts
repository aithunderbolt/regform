import api from './client'
import { Registration } from '../types'

export const registrationsApi = {
  // Submit registration
  submit: async (formId: string, data: Record<string, any>) => {
    const response = await api.post<Registration>('/registrations/submit', {
      form_id: formId,
      data,
    })
    return response.data
  },

  // Get registrations for a form
  list: async (formId: string) => {
    const { data } = await api.get<Registration[]>(`/registrations/${formId}`)
    return data
  },

  // Download CSV
  downloadCsv: async (formId: string) => {
    const response = await api.get(`/registrations/${formId}/download/csv`, {
      responseType: 'blob',
    })
    return response.data
  },

  // Download Excel
  downloadExcel: async (formId: string) => {
    const response = await api.get(`/registrations/${formId}/download/excel`, {
      responseType: 'blob',
    })
    return response.data
  },
}

