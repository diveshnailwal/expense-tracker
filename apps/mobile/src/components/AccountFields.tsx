import type { AccountType } from '@expense/shared'
import type { Control } from 'react-hook-form'
import { Text, View } from 'react-native'
import type { AccountFormValues } from '@/lib/account-form'
import { ACCOUNT_TYPE_LABEL, ACCOUNT_TYPES } from '@/lib/account-types'
import { makeStyles } from '@/theme'
import { Chip } from './Chip'
import { FormInput } from './FormInput'

const NAME_HINT: Record<AccountType, string> = {
  cash: 'e.g. Cash',
  bank: 'e.g. HDFC Savings',
  credit_card: 'e.g. ICICI Amazon Pay',
  wallet: 'e.g. Paytm'
}

type Props = {
  control: Control<AccountFormValues>
  // The type lives outside the form (chips, not a text input)
  type: AccountType
  onTypeChange: (type: AccountType) => void
  // Onboarding has no Cash option: everyone already has a Cash account
  types?: readonly AccountType[]
}

// Type chips + name + balance: the inputs of a new account
export function AccountFields({ control, type, onTypeChange, types = ACCOUNT_TYPES }: Props) {
  const styles = useStyles()
  const owes = type === 'credit_card'

  return (
    <>
      <View style={styles.field}>
        <Text style={styles.label}>Type</Text>
        {/* Wraps onto a second line on small phones instead of scrolling sideways */}
        <View style={styles.chips}>
          {types.map((value) => (
            <Chip
              key={value}
              label={ACCOUNT_TYPE_LABEL[value]}
              selected={type === value}
              onPress={() => onTypeChange(value)}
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
    </>
  )
}

const useStyles = makeStyles((t) => ({
  field: { gap: t.spacing.sm },
  label: { ...t.type.label, color: t.colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
  hint: { ...t.type.caption, color: t.colors.textMuted }
}))
