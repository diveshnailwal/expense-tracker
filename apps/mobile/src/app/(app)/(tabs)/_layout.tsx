import { useRouter } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'
import type { ColorValue } from 'react-native'
import { HeaderButton } from '@/components/HeaderButton'
import { Icon } from '@/components/Icon'
import { useTheme } from '@/theme'
import { accountIcons, icons, type IconName } from '@/theme/icons'

// tabBarIcon gets the right color (active / inactive) from the tab bar
const tabIcon =
  (name: IconName) =>
  ({ color }: { color: ColorValue }) => <Icon name={name} size={24} color={color} />

// JS tabs (not native tabs): drawn by React Native, so they follow our theme tokens exactly
// and take normal space at the bottom (screens end above the bar, nothing hides behind it)
export default function TabsLayout() {
  const t = useTheme()
  const router = useRouter()

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: t.colors.primaryText,
        tabBarInactiveTintColor: t.colors.textMuted,
        tabBarStyle: { backgroundColor: t.colors.surface, borderTopColor: t.colors.border },
        // Same header look as the Stack screens (see (app)/_layout.tsx)
        headerStyle: { backgroundColor: t.colors.background },
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerLeftContainerStyle: { paddingLeft: t.spacing.lg },
        headerRightContainerStyle: { paddingRight: t.spacing.lg }
      }}
    >
      {/* Home draws its own header (greeting + avatar) */}
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', headerShown: false, tabBarIcon: tabIcon(icons.home) }}
      />
      <Tabs.Screen
        name="transactions"
        options={{ title: 'Transactions', tabBarIcon: tabIcon(icons.receipt) }}
      />
      <Tabs.Screen
        name="budgets"
        options={{ title: 'Budgets', tabBarIcon: tabIcon(icons.budget) }}
      />
      <Tabs.Screen
        name="accounts"
        options={{
          title: 'Accounts',
          tabBarIcon: tabIcon(accountIcons.bank),
          headerRight: () => (
            <HeaderButton
              title="Add account"
              icon={icons.add}
              onPress={() => router.push('/account/new')}
            />
          )
        }}
      />
    </Tabs>
  )
}
