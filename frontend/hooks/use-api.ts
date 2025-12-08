'use client'

import { useState, useCallback } from 'react'
import type { Task, TaskStatus } from '../lib/types'
import { TASK_STATUS } from '../lib/types'

interface ErrorDetail {
  field: (string | number)[]
  message: string
}

export interface AppError {
  code?: string
  message: string
  details?: ErrorDetail[]
}

type ApiMethods = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

interface RequestOptions {
  method: ApiMethods
  headers?: Record<string, string>
  body?: any
}

export const useApi = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setErrorState] = useState<AppError | null>(null)

  const setError = useCallback((err: AppError | null) => {
    setErrorState(err)
  }, [])

  const request = useCallback(
    async <T>(endpoint: string, options: RequestOptions): Promise<T | null> => {
      setIsLoading(true)
      setError(null)

      try {
        const res = await fetch(endpoint, {
          method: options.method,
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
          },
          body: options.body ? JSON.stringify(options.body) : null,
        })

        if (!res.ok) {
          let errorData = null
          try {
            errorData = await res.json()
          } catch (e) {
            // JSONパースに失敗した場合は、errorDataはnullのまま
          }

          const err: AppError = {
            code: errorData?.code,
            message:
              errorData?.message ||
              `HTTPエラー: ${res.status} ${res.statusText}`,
            details: errorData?.details,
          }
          throw err
        }

        // 204 No Content のようなレスポンスボディがない場合を考慮
        if (res.status === 204) {
          return null
        }

        return (await res.json()) as T
      } catch (e: any) {
        setError(e as AppError)
        return null
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  const get = useCallback(
    <T>(endpoint: string) => {
      return request<T>(endpoint, { method: 'GET' })
    },
    [request],
  )

  const post = useCallback(
    <T>(endpoint: string, body: any) => {
      return request<T>(endpoint, { method: 'POST', body })
    },
    [request],
  )

  const patch = useCallback(
    <T>(endpoint: string, body: any) => {
      return request<T>(endpoint, { method: 'PATCH', body })
    },
    [request],
  )

  const put = useCallback(
    <T>(endpoint: string, body: any) => {
      return request<T>(endpoint, { method: 'PUT', body })
    },
    [request],
  )

  const updateTaskStatus = useCallback(
    (taskId: number, newStatus: TaskStatus) => {
      let endpoint = ''
      switch (newStatus) {
        case TASK_STATUS.COMPLETED:
          endpoint = `/api/tasks/${taskId}/complete`
          break
        case TASK_STATUS.TRASH:
          endpoint = `/api/tasks/${taskId}/trash`
          break
        case TASK_STATUS.TODO:
          endpoint = `/api/tasks/${taskId}/restore`
          break
        default:
          // その他のステータス(doing, paused)は未対応のため何もしない
          return Promise.resolve(null)
      }
      return patch<Task>(endpoint, {})
    },
    [patch],
  )

  return { isLoading, error, get, post, patch, put, updateTaskStatus, setError }
}
