import { zodResolver } from '@hookform/resolvers/zod'
import type { AccountType } from '@expense/shared'
import { Stack, useRouter } from 'expo-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ScrollView, Text } from 'react-native'
import { AccountFields } from '@/components/AccountFields'
import { HeaderButton } from '@/components/HeaderButton'
import { accountFormSchema, emptyAccountForm, toBalance } from '@/lib/account-form'
import { applyApiErrors } from '@/lib/form-errors'
import { useCreateAccount } from '@/lib/mutations'
import { makeStyles } from '@/theme'

export default function NewAccountScreen() {
  const styles = useStyles()
  const router = useRouter()
  const [type, setType] = useState<AccountType>('bank')

  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(accountFormSchema), defaultValues: emptyAccountForm })

  const createAccount = useCreateAccount()
  const onSubmit = handleSubmit(async ({ name, balance }) => {
    try {
      await createAccount.mutateAsync({ name, type, balance: toBalance(type, balance) })
      router.dismiss()
    } catch (err) {
      applyApiErrors(err, { setError, getValues })
    }
  })

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
    >
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderButton title="Cancel" onPress={() => router.dismiss()} />,
          headerRight: () => (
            <HeaderButton
              title="Save"
              primary
              loading={isSubmitting}
              onPress={() => void onSubmit()}
            />
          )
        }}
      />

      {errors.root && <Text style={styles.rootError}>{errors.root.message}</Text>}

      <AccountFields control={control} type={type} onTypeChange={setType} />
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  content: { gap: t.spacing.xl, padding: t.spacing.xl },
  rootError: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))
