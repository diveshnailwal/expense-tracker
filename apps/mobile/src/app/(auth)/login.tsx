import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema } from '@expense/shared'
import { useForm } from 'react-hook-form'
import { Text } from 'react-native'
import { AuthScreen } from '@/components/AuthScreen'
import { Button } from '@/components/Button'
import { FormInput } from '@/components/FormInput'
import { applyApiErrors } from '@/lib/form-errors'
import { login } from '@/lib/session'
import { makeStyles } from '@/theme'

export default function LoginScreen() {
  const styles = useStyles()
  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      // Success → store becomes signedIn → Stack.Protected moves us to (app) by itself
      await login(values)
    } catch (err) {
      applyApiErrors(err, { setError, getValues })
    }
  })

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Log in to see where your money goes."
      switchTo={{ prompt: 'New here?', label: 'Create an account', href: '/register' }}
    >
      <FormInput
        control={control}
        name="email"
        label="Email"
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      <FormInput
        control={control}
        name="password"
        label="Password"
        placeholder="Your password"
        secureTextEntry
        autoComplete="current-password"
        onSubmitEditing={() => void onSubmit()}
      />

      {errors.root && <Text style={styles.error}>{errors.root.message}</Text>}

      <Button title="Log in" loading={isSubmitting} onPress={() => void onSubmit()} />
    </AuthScreen>
  )
}

const useStyles = makeStyles((t) => ({
  error: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))
