import { toApiError } from '@expense/api-client'
import type { FieldValues, Path, UseFormGetValues, UseFormSetError } from 'react-hook-form'

type Form<T extends FieldValues> = {
  setError: UseFormSetError<T>
  getValues: UseFormGetValues<T>
}

// Shows an API error on the form: 400 field errors under their inputs, anything else at the bottom
export const applyApiErrors = <T extends FieldValues>(err: unknown, form: Form<T>) => {
  const { message, fieldErrors } = toApiError(err)
  const formFields = Object.keys(form.getValues())

  let placed = false
  for (const { field, message: fieldMessage } of fieldErrors) {
    if (formFields.includes(field)) {
      form.setError(field as Path<T>, { message: fieldMessage })
      placed = true
    }
  }

  // 401/409/500/offline, or a 400 on a field this form doesn't have
  if (!placed) form.setError('root', { message })
}
