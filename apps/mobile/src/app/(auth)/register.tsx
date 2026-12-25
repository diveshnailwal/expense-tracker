import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema } from '@expense/shared'
import { useForm } from 'react-hook-form'
import { Text } from 'react-native'
import { AuthScreen } from '@/components/AuthScreen'
import { Button } from '@/components/Button'
import { FormInput } from '@/components/FormInput'
import { applyApiErrors } from '@/lib/form-errors'
import { register } from '@/lib/session'
import { makeStyles } from '@/theme'

export default function RegisterScreen() {
  const styles = useStyles()
  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' }
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      // Server also creates the Cash account + default categories here
      await register(values)
    } catch (err) {
      applyApiErrors(err, { setError, getValues })
    }
  })

  return (
    <AuthScreen
      title="Create account"
      subtitle="Track every rupee in three taps."
      switchTo={{ prompt: 'Already have an account?', label: 'Log in', href: '/login' }}
    >
      <FormInput
        control={control}
        name="name"
        label="Name"
        placeholder="Your name"
        autoComplete="name"
      />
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
        placeholder="At least 6 characters"
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={() => void onSubmit()}
      />

      {errors.root && <Text style={styles.error}>{errors.root.message}</Text>}

      <Button title="Sign up" loading={isSubmitting} onPress={() => void onSubmit()} />
    </AuthScreen>
  )
}

const useStyles = makeStyles((t) => ({
  error: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))
