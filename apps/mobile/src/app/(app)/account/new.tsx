import { zodResolver } from '@hookform/resolvers/zod'
import { createAccountSchema, type AccountType } from '@expense/shared'
import { Stack, useRouter } from 'expo-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ScrollView, Text, View } from 'react-native'
import { z } from 'zod'
import { Chip } from '@/components/Chip'
import { FormInput } from '@/components/FormInput'
import { HeaderButton } from '@/components/HeaderButton'
import { ACCOUNT_TYPE_LABEL, ACCOUNT_TYPES } from '@/lib/account-types'
import { isPositiveAmount } from '@/lib/amount-input'
import { applyApiErrors } from '@/lib/form-errors'
import { useCreateAccount } from '@/lib/mutations'
import { makeStyles } from '@/theme'

const formSchema = z.object({
  name: createAccountSchema.shape.name,
  // Positive only: the decimal keypad has no minus key. For a credit card the user types
  // what they owe, and we send it negative. Empty = 0
  balance: z
    .string()
    .trim()
    .regex(/^(\d+(\.\d{1,2})?)?$/, 'Enter an amount like 2500 or 2500.50')
})

const NAME_HINT: Record<AccountType, string> = {
  cash: 'e.g. Cash',
  bank: 'e.g. HDFC Savings',
  credit_card: 'e.g. ICICI Amazon Pay',
  wallet: 'e.g. Paytm'
}

export default function NewAccountScreen() {
  const styles = useStyles()
  const router = useRouter()
  const [type, setType] = useState<AccountType>('bank')
  const owes = type === 'credit_card'

  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(formSchema), defaultValues: { name: '', balance: '' } })

  const createAccount = useCreateAccount()
  const onSubmit = handleSubmit(async ({ name, balance }) => {
    const amount = balance || '0'
    try {
      await createAccount.mutateAsync({
        name,
        type,
        // A card's bill is money you owe → a negative balance
        balance: owes && isPositiveAmount(amount) ? `-${amount}` : amount
      })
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

      <View style={styles.field}>
        <Text style={styles.label}>Type</Text>
        {/* Wraps onto a second line on small phones instead of scrolling sideways */}
        <View style={styles.chips}>
          {ACCOUNT_TYPES.map((value) => (
            <Chip
              key={value}
              label={ACCOUNT_TYPE_LABEL[value]}
              selected={type === value}
              onPress={() => setType(value)}
            />
          ))}
        </View>
      </View>

      <FormInput
        control={control}
        name="name"
        label="Name"
        placeholder={NAME_HINT[type]}
        autoCapitalize="words"
      />

      <View style={styles.field}>
        <FormInput
          control={control}
          name="balance"
          label={owes ? 'Amount you owe now (₹)' : 'Current balance (₹)'}
          placeholder="0"
          keyboardType="decimal-pad"
        />
        <Text style={styles.hint}>
          {owes
            ? 'Your unpaid card bill. Leave empty if it is paid off.'
            : "What's in it right now. The transactions you add change it from here."}
        </Text>
      </View>
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  content: { gap: t.spacing.xl, padding: t.spacing.xl },
  field: { gap: t.spacing.sm },
  label: { ...t.type.label, color: t.colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
  hint: { ...t.type.caption, color: t.colors.textMuted },
  rootError: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))
