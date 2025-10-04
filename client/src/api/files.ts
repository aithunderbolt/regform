import api from './client'

export const filesApi = {
  // Upload banner
  uploadBanner: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const { data } = await api.post<{ filename: string; url: string }>(
      '/files/upload/banner',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    )
    return data
  },

  // Upload field file
  uploadFieldFile: async (
    file: File,
    formId: string,
    fieldId: string,
    maxSizeKb?: number,
    allowedTypes?: string
  ) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('form_id', formId)
    formData.append('field_id', fieldId)
    if (maxSizeKb) formData.append('max_size_kb', maxSizeKb.toString())
    if (allowedTypes) formData.append('allowed_types', allowedTypes)
    
    const { data } = await api.post<{
      filename: string
      original_name: string
      url: string
      size: number
    }>('/files/upload/field', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  // List banners
  listBanners: async () => {
    const { data } = await api.get<Array<{ filename: string; url: string }>>(
      '/files/banners'
    )
    return data
  },
}

