import { zodResolver } from '@hookform/resolvers/zod'
import { toApiError, type Account } from '@expense/api-client'
import { formatMoney, updateAccountSchema } from '@expense/shared'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useForm } from 'react-hook-form'
import { Alert, ScrollView, Text, View } from 'react-native'
import { z } from 'zod'
import { AccountRow } from '@/components/AccountRow'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { FormInput } from '@/components/FormInput'
import { HeaderButton } from '@/components/HeaderButton'
import { ErrorView, LoadingView } from '@/components/StatusViews'
import { applyApiErrors } from '@/lib/form-errors'
import { useArchiveAccount, useUpdateAccount } from '@/lib/mutations'
import { useAccounts } from '@/lib/queries'
import { makeStyles } from '@/theme'

// Only the name can change here: the API doesn't allow editing type or balance
const formSchema = z.object({ name: updateAccountSchema.shape.name.unwrap() })

export default function EditAccountScreen() {
  const styles = useStyles()
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  // There's no "get one account" endpoint: the list is small and already cached from the tab
  const accounts = useAccounts()
  const account = accounts.data?.find((a) => a.id === Number(id))

  let body
  if (accounts.isPending) body = <LoadingView />
  else if (!accounts.data) {
    body = <ErrorView error={accounts.error} onRetry={() => void accounts.refetch()} />
  } else if (!account) {
    // Archived meanwhile, or a bad id in the URL
    body = (
      <View style={styles.center}>
        <Text style={styles.muted}>Account not found</Text>
        <Button title="Close" variant="secondary" onPress={() => router.dismiss()} />
      </View>
    )
  } else {
    // key: another account gets a fresh form (defaultValues are read once)
    body = <EditAccountForm key={account.id} account={account} />
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderButton title="Cancel" onPress={() => router.dismiss()} />
        }}
      />
      {body}
    </View>
  )
}

function EditAccountForm({ account }: { account: Account }) {
  const styles = useStyles()
  const router = useRouter()

  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isDirty, isSubmitting }
  } = useForm({ resolver: zodResolver(formSchema), defaultValues: { name: account.name } })

  const updateAccount = useUpdateAccount()
  const onSubmit = handleSubmit(async ({ name }) => {
    try {
      await updateAccount.mutateAsync({ id: account.id, input: { name } })
      router.dismiss()
    } catch (err) {
      applyApiErrors(err, { setError, getValues })
    }
  })

  const archiveAccount = useArchiveAccount()
  const confirmArchive = () => {
    Alert.alert(
      `Archive ${account.name}?`,
      `It disappears from your accounts and pickers, and its balance (${formatMoney(account.balance)}) stops counting in your total. Its past transactions stay.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: () => {
            archiveAccount.mutateAsync(account.id).then(
              () => router.dismiss(),
              (err: unknown) => Alert.alert("Couldn't archive", toApiError(err).message)
            )
          }
        }
      ]
    )
  }

  const busy = isSubmitting || archiveAccount.isPending

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton
              title="Save"
              primary
              disabled={!isDirty || busy}
              loading={isSubmitting}
              onPress={() => void onSubmit()}
            />
          )
        }}
      />

      <View style={styles.field}>
        <Card padded={false} style={styles.card}>
          <AccountRow account={account} />
        </Card>
        <Text style={styles.hint}>
          Type and balance can't be edited. The balance changes with the transactions you add.
        </Text>
      </View>

      {errors.root && <Text style={styles.rootError}>{errors.root.message}</Text>}

      <FormInput control={control} name="name" label="Name" autoCapitalize="words" />

      <Button
        title="Archive account"
        variant="danger"
        loading={archiveAccount.isPending}
        disabled={busy}
        onPress={confirmArchive}
      />
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.md,
    padding: t.spacing.xl
  },
  muted: { ...t.type.body, color: t.colors.textMuted },
  content: { gap: t.spacing.xl, padding: t.spacing.xl },
  field: { gap: t.spacing.sm },
  card: { paddingHorizontal: t.spacing.lg },
  hint: { ...t.type.caption, color: t.colors.textMuted },
  rootError: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))
