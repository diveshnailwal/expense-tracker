import { zodResolver } from '@hookform/resolvers/zod'
import type { AccountType } from '@expense/shared'
import { Fragment, useState } from 'react'
import { useForm } from 'react-hook-form'
import { ActivityIndicator, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AccountFields } from '@/components/AccountFields'
import { AccountRow } from '@/components/AccountRow'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Icon } from '@/components/Icon'
import { accountFormSchema, emptyAccountForm, toBalance } from '@/lib/account-form'
import { ACCOUNT_TYPES } from '@/lib/account-types'
import { useAuthStore } from '@/lib/auth-store'
import { applyApiErrors } from '@/lib/form-errors'
import { useCreateAccount } from '@/lib/mutations'
import { finishOnboarding } from '@/lib/onboarding'
import { useAccounts } from '@/lib/queries'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'

// Sign-up already created a Cash account, so here it's only the others
const TYPES = ACCOUNT_TYPES.filter((type) => type !== 'cash')

// Shown once, right after sign-up: add the accounts you pay from, then go to Home
export default function OnboardingScreen() {
  const t = useTheme()
  const styles = useStyles()
  const user = useAuthStore((s) => s.user)
  const firstName = user?.name.trim().split(' ')[0]
  const accounts = useAccounts()
  const [type, setType] = useState<AccountType>('bank')

  const {
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(accountFormSchema), defaultValues: emptyAccountForm })

  const createAccount = useCreateAccount()
  const onAdd = handleSubmit(async ({ name, balance }) => {
    try {
      // Waits for the accounts refetch too (see useCreateAccount), so the list above
      // already shows the new one when the form clears
      await createAccount.mutateAsync({ name, type, balance: toBalance(type, balance) })
      reset(emptyAccountForm)
    } catch (err) {
      applyApiErrors(err, { setError, getValues })
    }
  })

  // More than the Cash account that sign-up made → the user added something
  const added = (accounts.data?.length ?? 0) > 1
  const [finishing, setFinishing] = useState(false)
  const onFinish = async () => {
    setFinishing(true)
    // Flips needsOnboarding → the guard in (app)/_layout swaps this screen for the tabs
    await finishOnboarding()
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* No header here, so 'padding' needs no offset (same as the auth screens) */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logo}>
              <Icon name={icons.wallet} size={28} color={t.colors.onPrimary} />
            </View>
            <Text style={styles.title}>{firstName ? `Welcome, ${firstName}!` : 'Welcome!'}</Text>
            <Text style={styles.subtitle}>
              Add the accounts you pay from: your bank, a wallet, a credit card. Each one keeps its
              own balance.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your accounts</Text>
            <Card padded={false} style={styles.listCard}>
              {accounts.data ? (
                accounts.data.map((account, i) => (
                  <Fragment key={account.id}>
                    {i > 0 && <View style={styles.divider} />}
                    <AccountRow account={account} />
                  </Fragment>
                ))
              ) : (
                <ActivityIndicator color={t.colors.primary} style={styles.loading} />
              )}
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{added ? 'Add another' : 'Add an account'}</Text>
            <Card style={styles.formCard}>
              {errors.root && <Text style={styles.error}>{errors.root.message}</Text>}
              <AccountFields control={control} type={type} onTypeChange={setType} types={TYPES} />
              <Button
                title="Add account"
                variant="secondary"
                loading={isSubmitting}
                onPress={() => void onAdd()}
              />
            </Card>
          </View>
        </ScrollView>

        {/* Outside the ScrollView: always visible, and lifted above the keyboard */}
        <View style={styles.bottom}>
          <Button
            title={added ? 'Continue' : 'Skip for now'}
            variant={added ? 'primary' : 'secondary'}
            loading={finishing}
            disabled={isSubmitting}
            onPress={() => void onFinish()}
          />
          <Text style={styles.note}>You can change these any time in the Accounts tab.</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const useStyles = makeStyles((t) => ({
  safe: { flex: 1, backgroundColor: t.colors.background },
  flex: { flex: 1 },
  content: { padding: t.spacing.xl, gap: t.spacing.xl },
  header: { gap: t.spacing.sm },
  logo: {
    width: 56,
    height: 56,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: t.spacing.sm
  },
  title: { ...t.type.largeTitle, color: t.colors.text },
  subtitle: { ...t.type.body, color: t.colors.textMuted },
  section: { gap: t.spacing.md },
  sectionTitle: { ...t.type.headline, color: t.colors.text },
  listCard: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.xs },
  divider: { height: 1, backgroundColor: t.colors.border },
  loading: { paddingVertical: t.spacing.xl },
  formCard: { gap: t.spacing.lg },
  error: { ...t.type.label, color: t.colors.expense, textAlign: 'center' },
  bottom: {
    gap: t.spacing.sm,
    paddingHorizontal: t.spacing.xl,
    paddingTop: t.spacing.md,
    paddingBottom: t.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
    backgroundColor: t.colors.background
  },
  note: { ...t.type.caption, color: t.colors.textMuted, textAlign: 'center' }
}))
