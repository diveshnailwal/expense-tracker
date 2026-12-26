import { useState } from 'react'
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'
import { Icon } from './Icon'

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
  secureTextEntry,
  ...inputProps
}: Props<T>) {
  const t = useTheme()
  const styles = useStyles()
  // Hooks can't go inside `render` below (it's a callback), so focus state lives up here
  const [focused, setFocused] = useState(false)
  // Password fields start hidden; the eye button flips this
  const [hidden, setHidden] = useState(true)

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value, ref }, fieldState: { error } }) => (
        <View style={styles.wrap}>
          {label && <Text style={styles.label}>{label}</Text>}
          <View style={styles.field}>
            <TextInput
              // Lets react-hook-form focus the first invalid field on submit
              ref={ref}
              style={[
                styles.input,
                secureTextEntry && styles.withToggle,
                focused && styles.focused,
                error && styles.invalid,
                style
              ]}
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
              secureTextEntry={secureTextEntry && hidden}
              {...inputProps}
            />
            {secureTextEntry && (
              <Pressable
                onPress={() => setHidden((h) => !h)}
                style={styles.toggle}
                accessibilityRole="button"
                accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
              >
                <Icon name={hidden ? icons.show : icons.hide} color={t.colors.textMuted} />
              </Pressable>
            )}
          </View>
          {error && <Text style={styles.error}>{error.message}</Text>}
        </View>
      )}
    />
  )
}

const useStyles = makeStyles((t) => ({
  wrap: { gap: t.spacing.sm },
  label: { ...t.type.label, color: t.colors.text },
  // Holds the input + the eye button on top of its right edge
  field: { justifyContent: 'center' },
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
  // Room on the right so long passwords don't run under the eye button
  withToggle: { paddingRight: 52 },
  // Full height of the input, 52 wide: a big, easy tap target
  toggle: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 52,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // Focused: lifts to the card color with a primary border, so you see where you're typing
  focused: { borderColor: t.colors.primary, backgroundColor: t.colors.surface },
  invalid: { borderColor: t.colors.expense },
  error: { ...t.type.caption, color: t.colors.expense }
}))
