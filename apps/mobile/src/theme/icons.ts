import type { SymbolViewProps } from 'expo-symbols'

// expo-symbols draws native icons: SF Symbols on iOS, Material Symbols on Android/web.
// The two sets use different names, so every icon stores both.
type PlatformName = Exclude<SymbolViewProps['name'], string>
type IosName = NonNullable<PlatformName['ios']>
type AndroidName = NonNullable<PlatformName['android']>

export type IconName = { ios: IosName; android: AndroidName; web: AndroidName }

function sym(ios: IosName, android: AndroidName): IconName {
  return { ios, android, web: android }
}

// App-level icons. Screens use `icons.add`, never raw symbol names.
export const icons = {
  add: sym('plus', 'add'),
  home: sym('house', 'home'),
  close: sym('xmark', 'close'),
  backspace: sym('delete.left', 'backspace'),
  income: sym('arrow.down.left', 'south_west'),
  expense: sym('arrow.up.right', 'north_east'),
  wallet: sym('wallet.bifold', 'account_balance_wallet'),
  budget: sym('chart.pie', 'pie_chart'),
  receipt: sym('list.bullet.rectangle', 'receipt_long'),
  logout: sym('rectangle.portrait.and.arrow.right', 'logout'),
  search: sym('magnifyingglass', 'search'),
  clearText: sym('xmark.circle.fill', 'cancel'),
  previous: sym('chevron.left', 'chevron_left'),
  next: sym('chevron.right', 'chevron_right'),
  check: sym('checkmark', 'check'),
  categories: sym('tag', 'sell'),
  show: sym('eye', 'visibility'),
  hide: sym('eye.slash', 'visibility_off'),
  offline: sym('wifi.slash', 'wifi_off')
} satisfies Record<string, IconName>

// One icon per account type (accounts have no icon of their own yet)
export const accountIcons = {
  cash: sym('banknote', 'payments'),
  bank: sym('building.columns', 'account_balance'),
  credit_card: sym('creditcard', 'credit_card'),
  wallet: sym('wallet.bifold', 'account_balance_wallet')
} satisfies Record<string, IconName>

// The API seeds categories with lucide-style names ('utensils', 'car', ...).
// Map them here; anything unknown returns null and the UI shows the first letter instead.
const categoryIcons: Record<string, IconName> = {
  utensils: sym('fork.knife', 'restaurant'),
  'shopping-basket': sym('basket', 'shopping_basket'),
  car: sym('car', 'directions_car'),
  'shopping-bag': sym('bag', 'shopping_bag'),
  receipt: sym('doc.text', 'receipt_long'),
  home: sym('house', 'home'),
  film: sym('film', 'movie'),
  'heart-pulse': sym('cross.case', 'medical_services'),
  book: sym('book', 'menu_book'),
  ellipsis: sym('ellipsis', 'more_horiz'),
  briefcase: sym('briefcase', 'work'),
  'plus-circle': sym('plus.circle', 'add_circle'),
  // Extra choices for the user's own categories (same naming style as the seeded ones)
  coffee: sym('cup.and.saucer', 'local_cafe'),
  fuel: sym('fuelpump', 'local_gas_station'),
  plane: sym('airplane', 'flight'),
  smartphone: sym('iphone', 'smartphone'),
  wifi: sym('wifi', 'wifi'),
  shirt: sym('tshirt', 'checkroom'),
  gift: sym('gift', 'redeem'),
  dumbbell: sym('dumbbell', 'fitness_center'),
  paw: sym('pawprint', 'pets'),
  gamepad: sym('gamecontroller', 'sports_esports'),
  'trending-up': sym('chart.line.uptrend.xyaxis', 'trending_up'),
  'piggy-bank': sym('banknote', 'savings')
}

// The icon picker shows every icon we can draw, in this order
export const CATEGORY_ICON_NAMES = Object.keys(categoryIcons)

export function categoryIcon(name: string | null | undefined): IconName | null {
  return (name && categoryIcons[name]) || null
}
