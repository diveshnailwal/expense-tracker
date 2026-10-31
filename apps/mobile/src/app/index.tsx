import { registerSchema } from '@expense/shared'
import { StyleSheet, Text, View } from 'react-native'

// Temporary screen: proves the app can use the SAME Zod schema as the API
const result = registerSchema.safeParse({ name: '', email: 'bad', password: '1' })

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expense Tracker</Text>
      <Text>Shared schema errors (same as API):</Text>
      {!result.success &&
        result.error.issues.map((issue) => (
          <Text key={issue.path.join('.')} style={styles.error}>
            {issue.path.join('.')}: {issue.message}
          </Text>
        ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 16 },
  error: { color: '#DC2626' }
})
