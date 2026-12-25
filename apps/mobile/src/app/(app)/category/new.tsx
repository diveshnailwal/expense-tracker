import { zodResolver } from '@hookform/resolvers/zod'
import { categoryQuerySchema, createCategorySchema, type CategoryType } from '@expense/shared'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { ScrollView, Text, View } from 'react-native'
import { z } from 'zod'
import { CategoryIcon } from '@/components/CategoryIcon'
import { Chip } from '@/components/Chip'
import { ColorSwatches } from '@/components/ColorSwatches'
import { FormInput } from '@/components/FormInput'
import { HeaderButton } from '@/components/HeaderButton'
import { IconGrid } from '@/components/IconGrid'
import { CATEGORY_COLORS } from '@/lib/category-style'
import { applyApiErrors } from '@/lib/form-errors'
import { useCreateCategory } from '@/lib/mutations'
import { useCategories } from '@/lib/queries'
import { makeStyles } from '@/theme'
import { CATEGORY_ICON_NAMES } from '@/theme/icons'

const formSchema = z.object({ name: createCategorySchema.shape.name })

const TYPES = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' }
] as const satisfies readonly { value: CategoryType; label: string }[]

export default function NewCategoryScreen() {
  const styles = useStyles()
  const router = useRouter()
  // ?type=income when opened from the Income list; anything else → expense
  const params = useLocalSearchParams<{ type?: string }>()
  const fromUrl = categoryQuerySchema.safeParse({ type: params.type }).data?.type
  const [type, setType] = useState<CategoryType>(fromUrl ?? 'expense')
  const [icon, setIcon] = useState(CATEGORY_ICON_NAMES[0])
  const [color, setColor] = useState<string>(CATEGORY_COLORS[0])

  // To catch a duplicate name before asking the server (it would happily save two "Food")
  const existing = useCategories({ type })

  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(formSchema), defaultValues: { name: '' } })
  // Re-renders on every key, so the preview shows the name as it's typed
  const name = useWatch({ control, name: 'name' })

  const createCategory = useCreateCategory()
  const onSubmit = handleSubmit(async ({ name }) => {
    const taken = existing.data?.some((c) => c.name.toLowerCase() === name.toLowerCase())
    if (taken) {
      setError('name', { message: `You already have "${name}"` })
      return
    }
    try {
      await createCategory.mutateAsync({ name, type, icon, color })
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

      {/* Live preview: exactly how it will look in lists and pickers */}
      <View style={styles.preview}>
        <CategoryIcon category={{ name: name.trim() || '?', icon, color }} size={64} />
        <Text style={styles.previewName} numberOfLines={1}>
          {name.trim() || 'New category'}
        </Text>
      </View>

      {errors.root && <Text style={styles.error}>{errors.root.message}</Text>}

      <View style={styles.chips}>
        {TYPES.map((o) => (
          <Chip
            key={o.value}
            label={o.label}
            selected={type === o.value}
            onPress={() => setType(o.value)}
          />
        ))}
      </View>

      <FormInput
        control={control}
        name="name"
        label="Name"
        placeholder={type === 'income' ? 'e.g. Freelance' : 'e.g. Pets'}
        autoCapitalize="words"
      />

      <View style={styles.field}>
        <Text style={styles.label}>Icon</Text>
        <IconGrid names={CATEGORY_ICON_NAMES} selected={icon} color={color} onSelect={setIcon} />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Color</Text>
        <ColorSwatches colors={CATEGORY_COLORS} selected={color} onSelect={setColor} />
      </View>
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  content: { gap: t.spacing.xl, padding: t.spacing.xl },
  preview: { alignItems: 'center', gap: t.spacing.sm },
  previewName: { ...t.type.headline, color: t.colors.text },
  chips: { flexDirection: 'row', gap: t.spacing.sm },
  field: { gap: t.spacing.sm },
  label: { ...t.type.label, color: t.colors.text },
  error: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))
