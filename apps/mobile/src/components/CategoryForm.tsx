import { zodResolver } from '@hookform/resolvers/zod'
import { createCategorySchema } from '@expense/shared'
import { Stack } from 'expo-router'
import { useState, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { ScrollView, Text, View } from 'react-native'
import { z } from 'zod'
import { CATEGORY_COLORS } from '@/lib/category-style'
import { applyApiErrors } from '@/lib/form-errors'
import { makeStyles } from '@/theme'
import { CATEGORY_ICON_NAMES } from '@/theme/icons'
import { CategoryIcon } from './CategoryIcon'
import { ColorSwatches } from './ColorSwatches'
import { FormInput } from './FormInput'
import { HeaderButton } from './HeaderButton'
import { IconGrid } from './IconGrid'

// icon / color can be null on old categories: the preview then shows the first letter / gray
export type CategoryValues = { name: string; icon: string | null; color: string | null }

type Props = {
  initial: CategoryValues
  // Other categories of the same type: the API allows duplicate names, we don't
  siblings: { name: string }[] | undefined
  namePlaceholder: string
  // Shown above the name: type chips (new) or the fixed type (edit)
  top: ReactNode
  // Shown at the very end: the delete button (edit)
  footer?: ReactNode
  // Edit: Save stays disabled until something changed
  requireChange?: boolean
  // Something else is running (a delete): block Save
  busy?: boolean
  // Throws on an API error; the form shows it
  onSave: (values: CategoryValues) => Promise<void>
}

const formSchema = z.object({ name: createCategorySchema.shape.name })

// The new and edit screens are the same form: preview, name, icon, color, Save in the header
export function CategoryForm({
  initial,
  siblings,
  namePlaceholder,
  top,
  footer,
  requireChange = false,
  busy = false,
  onSave
}: Props) {
  const styles = useStyles()
  const [icon, setIcon] = useState(initial.icon)
  const [color, setColor] = useState(initial.color)

  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isDirty, isSubmitting }
  } = useForm({ resolver: zodResolver(formSchema), defaultValues: { name: initial.name } })
  // Re-renders on every key, so the preview shows the name as it's typed
  const typedName = useWatch({ control, name: 'name' })
  // icon / color live outside the form, so isDirty doesn't see them
  const changed = isDirty || icon !== initial.icon || color !== initial.color

  const onSubmit = handleSubmit(async ({ name }) => {
    if (siblings?.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setError('name', { message: `You already have "${name}"` })
      return
    }
    try {
      await onSave({ name, icon, color })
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
          headerRight: () => (
            <HeaderButton
              title="Save"
              primary
              disabled={(requireChange && !changed) || busy}
              loading={isSubmitting}
              onPress={() => void onSubmit()}
            />
          )
        }}
      />

      {/* Live preview: exactly how it will look in lists and pickers */}
      <View style={styles.preview}>
        <CategoryIcon category={{ name: typedName.trim() || '?', icon, color }} size={64} />
        <Text style={styles.previewName} numberOfLines={1}>
          {typedName.trim() || 'New category'}
        </Text>
      </View>

      {errors.root && <Text style={styles.error}>{errors.root.message}</Text>}

      {top}

      <FormInput
        control={control}
        name="name"
        label="Name"
        placeholder={namePlaceholder}
        autoCapitalize="words"
      />

      <View style={styles.field}>
        <Text style={styles.label}>Icon</Text>
        <IconGrid
          names={CATEGORY_ICON_NAMES}
          selected={icon}
          color={color ?? CATEGORY_COLORS[CATEGORY_COLORS.length - 1]}
          onSelect={setIcon}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Color</Text>
        <ColorSwatches colors={CATEGORY_COLORS} selected={color} onSelect={setColor} />
      </View>

      {footer}
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  content: { gap: t.spacing.xl, padding: t.spacing.xl },
  preview: { alignItems: 'center', gap: t.spacing.sm },
  previewName: { ...t.type.headline, color: t.colors.text },
  field: { gap: t.spacing.sm },
  label: { ...t.type.label, color: t.colors.text },
  error: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))
