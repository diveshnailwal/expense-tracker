import type { CategoryType } from '@expense/shared'
import { Stack, useRouter } from 'expo-router'
import { Fragment, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { CategoryIcon } from '@/components/CategoryIcon'
import { Chip } from '@/components/Chip'
import { EmptyState } from '@/components/EmptyState'
import { HeaderButton } from '@/components/HeaderButton'
import { ErrorView, LoadingView } from '@/components/StatusViews'
import { CATEGORY_TYPES } from '@/lib/category-style'
import { useCategories } from '@/lib/queries'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'

export default function CategoriesScreen() {
  const t = useTheme()
  const styles = useStyles()
  const router = useRouter()
  const [type, setType] = useState<CategoryType>('expense')
  // Same cache keys the pickers use, so whatever is added here shows up there too
  const categories = useCategories({ type })

  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await categories.refetch()
    setRefreshing(false)
  }

  // The new category gets the type that is open right now
  const addCategory = () => router.push({ pathname: '/category/new', params: { type } })

  let body
  if (categories.isPending) body = <LoadingView />
  else if (!categories.data) {
    body = <ErrorView error={categories.error} onRetry={() => void categories.refetch()} />
  } else {
    body = (
      <>
        <Card padded={false} style={styles.card}>
          {categories.data.length === 0 ? (
            <EmptyState icon={icons.categories} text="No categories yet" />
          ) : (
            categories.data.map((category, i) => (
              <Fragment key={category.id}>
                {i > 0 && <View style={styles.divider} />}
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/category/[id]',
                      // type: the edit screen reads the same cached list as this screen
                      params: { id: category.id, type: category.type }
                    })
                  }
                  accessibilityRole="button"
                  accessibilityHint="Opens the category to change or delete it"
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <CategoryIcon category={category} size={36} />
                  <Text style={styles.name} numberOfLines={1}>
                    {category.name}
                  </Text>
                </Pressable>
              </Fragment>
            ))
          )}
        </Card>
        <Button title="Add category" variant="secondary" onPress={addCategory} />
      </>
    )
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void onRefresh()}
          tintColor={t.colors.primary}
          colors={[t.colors.primary]}
          progressBackgroundColor={t.colors.surface}
        />
      }
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton title="Add category" icon={icons.add} onPress={addCategory} />
          )
        }}
      />

      <View style={styles.chips}>
        {CATEGORY_TYPES.map((o) => (
          <Chip
            key={o.value}
            label={o.label}
            selected={type === o.value}
            onPress={() => setType(o.value)}
          />
        ))}
      </View>

      {body}
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  content: { flexGrow: 1, padding: t.spacing.lg, gap: t.spacing.lg },
  chips: { flexDirection: 'row', gap: t.spacing.sm },
  card: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md
  },
  name: { ...t.type.body, color: t.colors.text, flex: 1 },
  divider: { height: 1, backgroundColor: t.colors.border },
  pressed: { opacity: 0.6 }
}))
