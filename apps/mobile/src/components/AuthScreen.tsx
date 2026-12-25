import { Link, type Href } from 'expo-router'
import type { ReactNode } from 'react'
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'
import { Icon } from './Icon'

type Props = {
  title: string
  subtitle?: string
  children: ReactNode
  // "New here? Create an account" line at the bottom
  switchTo: { prompt: string; label: string; href: Href }
}

// Shared shell for login/register: logo, big title, form, and a link to the other screen.
// Scrolls and moves up with the keyboard so the inputs and button never hide behind it.
export function AuthScreen({ title, subtitle, children, switchTo }: Props) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <SafeAreaView style={styles.safe}>
      {/* Android is edge-to-edge (the window no longer shrinks for the keyboard), so
          'padding' is right on both platforms */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.content}
          // Tapping the button while the keyboard is open presses it (instead of only closing the keyboard)
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logo}>
              <Icon name={icons.wallet} size={28} color={t.colors.onPrimary} />
            </View>
            <Text style={styles.title}>{title}</Text>
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>

          <View style={styles.form}>{children}</View>

          <Text style={styles.switchText}>
            {switchTo.prompt}{' '}
            <Link href={switchTo.href} replace style={styles.link}>
              {switchTo.label}
            </Link>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const useStyles = makeStyles((t) => ({
  safe: { flex: 1, backgroundColor: t.colors.background },
  flex: { flex: 1 },
  // flexGrow (not flex) so short forms sit in the middle but long ones can still scroll
  content: { flexGrow: 1, justifyContent: 'center', padding: t.spacing.xl, gap: t.spacing.xxl },
  header: { gap: t.spacing.sm },
  logo: {
    width: 56,
    height: 56,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: t.spacing.sm
  },
  title: { ...t.type.largeTitle, color: t.colors.text },
  subtitle: { ...t.type.body, color: t.colors.textMuted },
  form: { gap: t.spacing.lg },
  switchText: { ...t.type.body, color: t.colors.textMuted, textAlign: 'center' },
  link: { ...t.type.body, fontWeight: '600', color: t.colors.primaryText }
}))
