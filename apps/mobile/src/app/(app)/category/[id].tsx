import { toApiError, type Category } from '@expense/api-client'
import { categoryQuerySchema } from '@expense/shared'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { Alert, Text, View } from 'react-native'
import { Button } from '@/components/Button'
import { CategoryForm } from '@/components/CategoryForm'
import { HeaderButton } from '@/components/HeaderButton'
import { ErrorView, LoadingView } from '@/components/StatusViews'
import { CATEGORY_TYPES } from '@/lib/category-style'
import { useDeleteCategory, useUpdateCategory } from '@/lib/mutations'
import { useCategories } from '@/lib/queries'
import { makeStyles } from '@/theme'

export default function EditCategoryScreen() {
  const styles = useStyles()
  const router = useRouter()
  const params = useLocalSearchParams<{ id: string; type?: string }>()
  // With the type, this is the exact cache entry the Categories screen already loaded
  const type = categoryQuerySchema.safeParse({ type: params.type }).data?.type
  const categories = useCategories({ type })
  const category = categories.data?.find((c) => c.id === Number(params.id))

  let body
  if (categories.isPending) body = <LoadingView />
  else if (!categories.data) {
    body = <ErrorView error={categories.error} onRetry={() => void categories.refetch()} />
  } else if (!category) {
    body = (
      <View style={styles.center}>
        <Text style={styles.muted}>Category not found</Text>
        <Button title="Close" variant="secondary" onPress={() => router.dismiss()} />
      </View>
    )
  } else if (category.userId === null) {
    // Built-in (shared by everyone): the API refuses changes
    body = (
      <View style={styles.center}>
        <Text style={styles.muted}>Built-in categories can't be changed.</Text>
        <Button title="Close" variant="secondary" onPress={() => router.dismiss()} />
      </View>
    )
  } else {
    body = (
      <EditCategoryForm
        key={category.id}
        category={category}
        siblings={categories.data.filter((c) => c.type === category.type && c.id !== category.id)}
      />
    )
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

function EditCategoryForm({ category, siblings }: { category: Category; siblings: Category[] }) {
  const styles = useStyles()
  const router = useRouter()
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()
  const typeLabel = CATEGORY_TYPES.find((o) => o.value === category.type)?.label

  const confirmDelete = () => {
    Alert.alert(
      `Delete ${category.name}?`,
      "This only works if no transaction or budget uses it. It can't be undone.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteCategory.mutateAsync(category.id).then(
              () => router.dismiss(),
              // 409: the server says what still uses it ("Used by 3 transactions…")
              (err: unknown) => Alert.alert("Can't delete", toApiError(err).message)
            )
          }
        }
      ]
    )
  }

  return (
    <CategoryForm
      initial={{ name: category.name, icon: category.icon, color: category.color }}
      siblings={siblings}
      namePlaceholder={category.name}
      requireChange
      busy={deleteCategory.isPending}
      top={
        <Text style={styles.muted}>
          {typeLabel} category · the type can't be changed, its transactions depend on it.
        </Text>
      }
      footer={
        <Button
          title="Delete category"
          variant="danger"
          loading={deleteCategory.isPending}
          onPress={confirmDelete}
        />
      }
      onSave={async ({ name, icon, color }) => {
        await updateCategory.mutateAsync({
          id: category.id,
          // undefined = leave as it is (an old category without an icon keeps none)
          input: { name, icon: icon ?? undefined, color: color ?? undefined }
        })
        router.dismiss()
      }}
    />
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
  muted: { ...t.type.body, color: t.colors.textMuted, textAlign: 'center' }
}))
