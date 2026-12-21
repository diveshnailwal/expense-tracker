import axios from 'axios'

export type FieldError = { field: string; message: string }

// One shape for every failure, so screens never dig into axios internals
export type ApiError = {
  // null = no response at all (offline, timeout, server down)
  status: number | null
  message: string
  // Only filled for 400 "Validation failed"
  fieldErrors: FieldError[]
}

type ErrorBody = { message?: string; errors?: FieldError[] }

export const toApiError = (err: unknown): ApiError => {
  if (!axios.isAxiosError<ErrorBody>(err)) {
    return { status: null, message: 'Something went wrong', fieldErrors: [] }
  }
  if (!err.response) {
    return { status: null, message: 'Could not reach the server', fieldErrors: [] }
  }

  const { status, data } = err.response
  return {
    status,
    message: data?.message ?? 'Something went wrong',
    fieldErrors: data?.errors ?? []
  }
}
