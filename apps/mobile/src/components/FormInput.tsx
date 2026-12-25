import { useState } from 'react'
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { Text, TextInput, View, type TextInputProps } from 'react-native'
import { makeStyles, useTheme } from '@/theme'

// Any TextInput prop (placeholder, secureTextEntry, keyboardType…) passes straight through.
// value / onChangeText / onBlur come from react-hook-form, so they're not allowed here.
type Props<T extends FieldValues> = Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> & {
  control: Control<T>
  name: FieldPath<T>
  label?: string
}

// Label + TextInput + react-hook-form Controller + the field's error message, in one piece
export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  style,
  onFocus,
  ...inputProps
}: Props<T>) {
  const t = useTheme()
  const styles = useStyles()
  // Hooks can't go inside `render` below (it's a callback), so focus state lives up here
  const [focused, setFocused] = useState(false)

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value, ref }, fieldState: { error } }) => (
        <View style={styles.wrap}>
          {label && <Text style={styles.label}>{label}</Text>}
          <TextInput
            // Lets react-hook-form focus the first invalid field on submit
            ref={ref}
            style={[styles.input, focused && styles.focused, error && styles.invalid, style]}
            placeholderTextColor={t.colors.textMuted}
            selectionColor={t.colors.primary}
            cursorColor={t.colors.primary}
            value={value}
            onChangeText={onChange}
            onFocus={(e) => {
              setFocused(true)
              onFocus?.(e)
            }}
            onBlur={() => {
              setFocused(false)
              onBlur()
            }}
            {...inputProps}
          />
          {error && <Text style={styles.error}>{error.message}</Text>}
        </View>
      )}
    />
  )
}

const useStyles = makeStyles((t) => ({
  wrap: { gap: t.spacing.sm },
  label: { ...t.type.label, color: t.colors.text },
  input: {
    ...t.type.body,
    minHeight: 52,
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: t.colors.surfaceMuted,
    color: t.colors.text
  },
  // Focused: lifts to the card color with a primary border, so you see where you're typing
  focused: { borderColor: t.colors.primary, backgroundColor: t.colors.surface },
  invalid: { borderColor: t.colors.expense },
  error: { ...t.type.caption, color: t.colors.expense }
}))
