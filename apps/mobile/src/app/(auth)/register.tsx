import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema } from '@expense/shared'
import { Link } from 'expo-router'
import { useForm } from 'react-hook-form'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from '@/components/Button'
import { FormInput } from '@/components/FormInput'
import { applyApiErrors } from '@/lib/form-errors'
import { register } from '@/lib/session'
import { colors } from '@/theme'

export default function RegisterScreen() {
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
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>

      <FormInput control={control} name="name" placeholder="Name" autoComplete="name" />
      <FormInput
        control={control}
        name="email"
        placeholder="Email"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      <FormInput
        control={control}
        name="password"
        placeholder="Password (min 6 characters)"
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={() => void onSubmit()}
      />

      {errors.root && <Text style={styles.error}>{errors.root.message}</Text>}

      <Button title="Sign up" loading={isSubmitting} onPress={() => void onSubmit()} />

      <Link href="/login" replace style={styles.link}>
        Already have an account? Log in
      </Link>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 12, color: colors.text },
  error: { color: colors.expense },
  link: { color: colors.primary, textAlign: 'center', marginTop: 8 }
})
