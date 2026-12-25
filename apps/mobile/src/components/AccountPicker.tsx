import type { Account } from '@expense/api-client'
import { ScrollView } from 'react-native'
import { makeStyles } from '@/theme'
import { Chip } from './Chip'

type Props = {
  accounts: Account[]
  selectedId: number | null
  onSelect: (id: number) => void
}

// Pills: "Cash" "HDFC" "Paytm". Usually the default is right, so this stays small.
export function AccountPicker({ accounts, selectedId, onSelect }: Props) {
  const styles = useStyles()

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {accounts.map((a) => (
        <Chip
          key={a.id}
          label={a.name}
          accessibilityLabel={`Account ${a.name}`}
          selected={a.id === selectedId}
          onPress={() => onSelect(a.id)}
        />
      ))}
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  row: { gap: t.spacing.sm, paddingHorizontal: t.spacing.xl }
}))
