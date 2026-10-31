import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { api, API_URL } from '@/lib/api'

// Temporary screen: checks that the phone can reach the API on the Mac
export default function Index() {
  const [status, setStatus] = useState('Not checked yet')

  const checkApi = async () => {
    setStatus('Checking...')
    try {
      const { data } = await api.http.get<{ status: string }>('/health')
      setStatus(`✅ API says: ${data.status}`)
    } catch (err) {
      setStatus(`❌ ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expense Tracker</Text>
      <Text style={styles.url}>{API_URL}</Text>
      <Pressable style={styles.button} onPress={checkApi}>
        <Text style={styles.buttonText}>Check API</Text>
      </Pressable>
      <Text>{status}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 24, fontWeight: '700' },
  url: { color: '#6B7280' },
  button: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8
  },
  buttonText: { color: 'white', fontWeight: '600' }
})
