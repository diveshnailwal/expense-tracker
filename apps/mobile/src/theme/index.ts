import { DarkTheme, DefaultTheme, type Theme as NavigationTheme } from 'expo-router'
import {
  StyleSheet,
  useColorScheme,
  type ImageStyle,
  type TextStyle,
  type ViewStyle
} from 'react-native'

import * as tokens from './tokens'
import type { ColorScheme, Palette } from './tokens'

export * from './tokens'

export type Theme = {
  scheme: ColorScheme
  colors: Palette
  spacing: typeof tokens.spacing
  radius: typeof tokens.radius
  type: typeof tokens.type
  shadow: (typeof tokens.shadows)[ColorScheme]
}

function buildTheme(scheme: ColorScheme): Theme {
  return {
    scheme,
    colors: tokens.palettes[scheme],
    spacing: tokens.spacing,
    radius: tokens.radius,
    type: tokens.type,
    shadow: tokens.shadows[scheme]
  }
}

// Built once at startup, so useTheme() returns the SAME object on every render
const themes: Record<ColorScheme, Theme> = {
  light: buildTheme('light'),
  dark: buildTheme('dark')
}

// Follows the phone's light/dark setting and re-renders when the user flips it
export function useTheme(): Theme {
  return themes[useColorScheme() === 'dark' ? 'dark' : 'light']
}

type NamedStyles<T> = { [K in keyof T]: ViewStyle | TextStyle | ImageStyle }

// Usage:  const useStyles = makeStyles((t) => ({ card: { backgroundColor: t.colors.surface } }))
//         inside the component:  const styles = useStyles()
// Styles are created at most twice per component file (once per scheme) and then reused.
export function makeStyles<T extends NamedStyles<T>>(factory: (t: Theme) => T) {
  const cache: Partial<Record<ColorScheme, T>> = {}
  return function useStyles(): T {
    const t = useTheme()
    return (cache[t.scheme] ??= StyleSheet.create(factory(t)))
  }
}

// '#4F46E5' + 0.12 -> '#4F46E51F' (8-digit hex = color + opacity). For tinted backgrounds.
export function withAlpha(hex: string, alpha: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`withAlpha needs #RRGGBB, got ${hex}`)
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
  return hex + a.toString(16).padStart(2, '0').toUpperCase()
}

// Headers, tab bars and screen backgrounds drawn by expo-router use these colors
function buildNavigationTheme(scheme: ColorScheme): NavigationTheme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme
  const c = tokens.palettes[scheme]
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primaryText,
      background: c.background,
      card: c.surface,
      text: c.text,
      border: c.border,
      notification: c.expense
    }
  }
}

export const navigationThemes: Record<ColorScheme, NavigationTheme> = {
  light: buildNavigationTheme('light'),
  dark: buildNavigationTheme('dark')
}

/**
 * @deprecated Old light-only colors, kept so not-yet-migrated screens still work.
 * Use `useTheme().colors` or `makeStyles`. Delete once nothing imports it.
 */
export const colors = {
  text: tokens.palettes.light.text,
  muted: tokens.palettes.light.textMuted,
  border: tokens.palettes.light.border,
  background: tokens.palettes.light.background,
  card: tokens.palettes.light.surface,
  primary: tokens.palettes.light.primary,
  income: tokens.palettes.light.income,
  expense: tokens.palettes.light.expense,
  warning: tokens.palettes.light.warning
}
