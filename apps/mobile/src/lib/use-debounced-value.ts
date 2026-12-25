import { useEffect, useState } from 'react'

// Gives back `value`, but only once it has stopped changing for `delay` ms.
// Search box: typing "swiggy" sends one request, not six.
export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    // A new keystroke before the delay is up cancels the pending update
    return () => clearTimeout(id)
  }, [value, delay])

  return debounced
}
