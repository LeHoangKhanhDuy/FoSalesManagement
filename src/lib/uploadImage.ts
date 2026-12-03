import { http } from '@/lib/http'

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData()
  body.append('file', file)
  return (await http.post<{ url: string }>('/api/uploads/images', body)).url
}
