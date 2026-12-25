import { categoryQuerySchema, type CategoryType } from '@expense/shared'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { CategoryForm } from '@/components/CategoryForm'
import { Chip } from '@/components/Chip'
import { HeaderButton } from '@/components/HeaderButton'
import { CATEGORY_COLORS, CATEGORY_TYPES } from '@/lib/category-style'
import { useCreateCategory } from '@/lib/mutations'
import { useCategories } from '@/lib/queries'
import { makeStyles } from '@/theme'
import { CATEGORY_ICON_NAMES } from '@/theme/icons'

export default function NewCategoryScreen() {
  const styles = useStyles()
  const router = useRouter()
  // ?type=income when opened from the Income list; anything else → expense
  const params = useLocalSearchParams<{ type?: string }>()
  const fromUrl = categoryQuerySchema.safeParse({ type: params.type }).data?.type
  const [type, setType] = useState<CategoryType>(fromUrl ?? 'expense')
  // Same type's categories, for the duplicate-name check
  const siblings = useCategories({ type })

  const createCategory = useCreateCategory()

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderButton title="Cancel" onPress={() => router.dismiss()} />
        }}
      />
      <CategoryForm
        initial={{ name: '', icon: CATEGORY_ICON_NAMES[0], color: CATEGORY_COLORS[0] }}
        siblings={siblings.data}
        namePlaceholder={type === 'income' ? 'e.g. Freelance' : 'e.g. Pets'}
        top={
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
        }
        onSave={async ({ name, icon, color }) => {
          await createCategory.mutateAsync({
            name,
            type,
            icon: icon ?? undefined,
            color: color ?? undefined
          })
          router.dismiss()
        }}
      />
    </>
  )
}

const useStyles = makeStyles((t) => ({
  chips: { flexDirection: 'row', gap: t.spacing.sm }
}))
