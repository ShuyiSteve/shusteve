import { useCallback, useEffect, useState } from 'react'

export interface Post {
  id: number
  title: string
  slug: string
  description: string
  content: string
  coverImageUrl: string
  category: string
  published: boolean
  createdAt: string
}

export interface Photo {
  id: number
  title: string
  description: string
  imageUrl: string
  location: string
  takenAt: string | null
}

export interface Upload {
  name: string
  url: string
  size: number
  modifiedAt: string
  used: boolean
}

export async function api<T = void>(path: string, method = 'GET', body?: object): Promise<T> {
  const isForm = body instanceof FormData
  const res = await fetch(`/api${path}`, {
    method,
    headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
    body: isForm ? body : JSON.stringify(body),
  })
  const data = await res.json().catch(() => null) // empty on 204, HTML when Nginx answers
  if (res.status === 413) throw new Error('That file is too large.')
  if (!res.ok) throw new Error(data?.error ?? `The server answered with an error (${res.status}).`)
  return data
}

export function useFetch<T>(path: string) {
  const [state, setState] = useState<{ data?: T; error?: string }>({})
  const reload = useCallback(
    () => api<T>(path).then((data) => setState({ data }), (e: Error) => setState({ error: e.message })),
    [path],
  )
  useEffect(() => {
    setState({})
    reload()
  }, [reload])
  return { ...state, reload }
}

export const formatDate = (iso: string, options: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) =>
  new Date(iso).toLocaleDateString('en-GB', options)
