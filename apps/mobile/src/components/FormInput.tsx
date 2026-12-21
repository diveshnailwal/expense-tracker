import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'
import { colors } from '@/theme'

// Any TextInput prop (placeholder, secureTextEntry, keyboardType…) passes straight through.
// value / onChangeText / onBlur come from react-hook-form, so they're not allowed here.
type Props<T extends FieldValues> = Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> & {
  control: Control<T>
  name: FieldPath<T>
}

// TextInput + react-hook-form Controller + the field's error message, in one piece
export function FormInput<T extends FieldValues>({
  control,
  name,
  style,
  ...inputProps
}: Props<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <View style={styles.wrap}>
          <TextInput
            style={[styles.input, error && styles.inputError, style]}
            placeholderTextColor={colors.muted}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            {...inputProps}
          />
          {error && <Text style={styles.error}>{error.message}</Text>}
        </View>
      )}
    />
  )
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text
  },
  inputError: { borderColor: colors.expense },
  error: { color: colors.expense, fontSize: 13 }
})
