import { toApiError, type TxFilter } from '@expense/api-client'
import { FlashList } from '@shopify/flash-list'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button } from '@/components/Button'
import { Chip } from '@/components/Chip'
import { EmptyState } from '@/components/EmptyState'
import { SearchField } from '@/components/SearchField'
import { TransactionRow } from '@/components/TransactionRow'
import { groupByDay } from '@/lib/group-by-day'
import { useTransactions } from '@/lib/queries'
import { useDebouncedValue } from '@/lib/use-debounced-value'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'

const TYPE_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'expense', label: 'Expenses' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfers' }
] as const
type TypeOption = (typeof TYPE_OPTIONS)[number]['value']

export default function TransactionsScreen() {
  const t = useTheme()
  const styles = useStyles()
  const insets = useSafeAreaInsets()
  const router = useRouter()

  const [type, setType] = useState<TypeOption>('all')
  const [search, setSearch] = useState('')
  // The box updates on every key; the query only after 300 ms of no typing
  const q = useDebouncedValue(search.trim(), 300)

  // Part of the cache key: every filter combination gets its own cached list
  const filter: TxFilter = {
    type: type === 'all' ? undefined : type,
    q: q || undefined
  }
  const isFiltered = filter.type !== undefined || filter.q !== undefined
  const list = useTransactions(filter)

  // Same idea as Home: spinner only when the user pulls, not on background refetches
  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await list.refetch()
    setRefreshing(false)
  }

  // FlashList calls this when the user is half a screen from the bottom.
  // It can fire more than once, so skip when a page is already loading or there's none left.
  // After a failed page we wait for the footer's "tap to retry" instead of retrying on every scroll.
  // isPlaceholderData: the rows on screen belong to the OLD filter, don't page them
  const loadMore = () => {
    if (
      list.hasNextPage &&
      !list.isFetchingNextPage &&
      !list.isFetchNextPageError &&
      !list.isPlaceholderData
    ) {
      void list.fetchNextPage()
    }
  }

  // Only the list area changes between loading / error / list. The search box stays
  // mounted, so the keyboard doesn't close while results load.
  let body
  if (list.isPending) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={t.colors.primary} />
      </View>
    )
  } else if (!list.data) {
    // First page failed and nothing is cached
    body = (
      <View style={styles.center}>
        <Text style={styles.errorText}>{toApiError(list.error).message}</Text>
        <Button title="Try again" variant="secondary" onPress={() => void list.refetch()} />
      </View>
    )
  } else {
    // pages = [{ items, nextCursor }, ...] → one flat array → day headings mixed in
    const { items, headerIndices } = groupByDay(list.data.pages.flatMap((page) => page.items))

    body = (
      <FlashList
        data={items}
        keyExtractor={(item) => item.key}
        // Headings are only reused for headings, rows for rows → less layout work while scrolling
        getItemType={(item) => item.kind}
        stickyHeaderIndices={headerIndices}
        renderItem={({ item }) =>
          item.kind === 'day' ? (
            <Text style={styles.dayHeading} accessibilityRole="header">
              {item.title}
            </Text>
          ) : (
            // Each row draws its own slice of the day's card: top corners on the first row,
            // bottom corners on the last, a divider on top of every row except the first
            <Pressable
              onPress={() =>
                router.push({ pathname: '/transaction/[id]', params: { id: item.tx.id } })
              }
              accessibilityRole="button"
              accessibilityHint="Opens the transaction to edit"
              style={({ pressed }) => [
                styles.card,
                item.first && styles.cardTop,
                item.last && styles.cardBottom,
                pressed && styles.cardPressed
              ]}
            >
              {!item.first && <View style={styles.divider} />}
              <TransactionRow transaction={item.tx} showDate={false} />
            </Pressable>
          )
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        // Scrolling the list hides the keyboard; a tap on a row works on the first try
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          list.isRefetchError ? (
            <Text style={styles.stale}>Couldn't refresh. Showing saved data.</Text>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState
            icon={isFiltered ? icons.search : icons.receipt}
            text={isFiltered ? 'No transactions match' : 'No transactions yet'}
          />
        }
        ListFooterComponent={
          list.isFetchingNextPage ? (
            <ActivityIndicator color={t.colors.primary} style={styles.footer} />
          ) : list.isFetchNextPageError ? (
            <Pressable onPress={() => void list.fetchNextPage()} style={styles.footer}>
              <Text style={styles.retry}>Couldn't load more. Tap to retry</Text>
            </Pressable>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor={t.colors.primary}
            colors={[t.colors.primary]}
            progressBackgroundColor={t.colors.surface}
          />
        }
        // Side padding lives on the items, not here: a sticky heading is drawn outside
        // the content container, so it would ignore it. Bottom: home indicator / gesture bar
        contentContainerStyle={{ paddingBottom: insets.bottom + t.spacing.lg }}
      />
    )
  }

  return (
    <View style={styles.screen}>
      <View style={styles.filters}>
        <View style={styles.searchRow}>
          <SearchField
            value={search}
            onChangeText={setSearch}
            placeholder="Search note, merchant or category"
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {TYPE_OPTIONS.map((o) => (
            <Chip
              key={o.value}
              label={o.label}
              accessibilityLabel={`Show ${o.label.toLowerCase()}`}
              selected={type === o.value}
              onPress={() => setType(o.value)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Old results stay visible (dimmed) while the new filter loads */}
      <View style={[styles.listArea, list.isPlaceholderData && styles.loadingOld]}>{body}</View>
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1 },
  filters: { gap: t.spacing.md, paddingTop: t.spacing.sm, paddingBottom: t.spacing.xs },
  searchRow: { paddingHorizontal: t.spacing.lg },
  chips: { gap: t.spacing.sm, paddingHorizontal: t.spacing.lg },
  listArea: { flex: 1 },
  loadingOld: { opacity: 0.5 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.md,
    padding: t.spacing.xl
  },
  // Opaque background: when it sticks, rows scroll underneath it
  dayHeading: {
    ...t.type.label,
    color: t.colors.textMuted,
    backgroundColor: t.colors.background,
    paddingHorizontal: t.spacing.xl,
    paddingTop: t.spacing.lg,
    paddingBottom: t.spacing.sm
  },
  card: {
    backgroundColor: t.colors.surface,
    marginHorizontal: t.spacing.lg,
    paddingHorizontal: t.spacing.lg
  },
  cardTop: { borderTopLeftRadius: t.radius.lg, borderTopRightRadius: t.radius.lg },
  cardBottom: { borderBottomLeftRadius: t.radius.lg, borderBottomRightRadius: t.radius.lg },
  cardPressed: { backgroundColor: t.colors.surfaceMuted },
  divider: { height: 1, backgroundColor: t.colors.border },
  stale: {
    ...t.type.caption,
    color: t.colors.warning,
    paddingHorizontal: t.spacing.lg,
    paddingTop: t.spacing.md
  },
  footer: { paddingVertical: t.spacing.xl, alignItems: 'center' },
  retry: { ...t.type.label, color: t.colors.primaryText },
  errorText: { ...t.type.body, color: t.colors.textMuted, textAlign: 'center' }
}))
