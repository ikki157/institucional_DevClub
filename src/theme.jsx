import { useCallback, useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './theme-context'

const STORAGE_KEY = 'devclub-theme'
const LIGHT_THEME = 'light'
const DARK_THEME = 'dark'
const THEME_COLORS = {
  [LIGHT_THEME]: '#f4f5ee',
  [DARK_THEME]: '#11150e',
}

function isTheme(value) {
  return value === LIGHT_THEME || value === DARK_THEME
}

function readStoredTheme() {
  try {
    const value = window.localStorage?.getItem(STORAGE_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

function readSystemTheme() {
  try {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? DARK_THEME : LIGHT_THEME
  } catch {
    return LIGHT_THEME
  }
}

function readInitialState() {
  const rootTheme = document.documentElement.dataset.theme
  const rootSource = document.documentElement.dataset.themeSource
  if (isTheme(rootTheme)) {
    return {
      theme: rootTheme,
      hasManualPreference: rootSource === 'manual',
    }
  }

  const storedTheme = readStoredTheme()
  return {
    theme: storedTheme ?? readSystemTheme(),
    hasManualPreference: Boolean(storedTheme),
  }
}

function applyTheme(theme, source) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.dataset.themeSource = source
  root.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

function subscribeToMedia(mediaQuery, listener) {
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', listener)
    return () => mediaQuery.removeEventListener('change', listener)
  }
  if (typeof mediaQuery.addListener === 'function') {
    mediaQuery.addListener(listener)
    return () => mediaQuery.removeListener(listener)
  }
  return undefined
}

export function ThemeProvider({ children }) {
  const [themeState, setThemeState] = useState(readInitialState)
  const { theme, hasManualPreference } = themeState

  useEffect(() => {
    applyTheme(theme, hasManualPreference ? 'manual' : 'system')
  }, [hasManualPreference, theme])

  useEffect(() => {
    if (hasManualPreference || typeof window.matchMedia !== 'function') return undefined

    let mediaQuery
    try {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    } catch {
      return undefined
    }

    const updateFromSystem = (event) => {
      setThemeState({
        theme: event.matches ? DARK_THEME : LIGHT_THEME,
        hasManualPreference: false,
      })
    }
    return subscribeToMedia(mediaQuery, updateFromSystem)
  }, [hasManualPreference])

  useEffect(() => {
    const syncAcrossTabs = (event) => {
      if (event.key !== STORAGE_KEY) return
      if (isTheme(event.newValue)) {
        setThemeState({ theme: event.newValue, hasManualPreference: true })
      } else {
        setThemeState({ theme: readSystemTheme(), hasManualPreference: false })
      }
    }
    window.addEventListener('storage', syncAcrossTabs)
    return () => window.removeEventListener('storage', syncAcrossTabs)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const nextTheme = current.theme === DARK_THEME ? LIGHT_THEME : DARK_THEME
      try {
        window.localStorage?.setItem(STORAGE_KEY, nextTheme)
      } catch {
        // A preferência permanece ativa nesta sessão quando o armazenamento não está disponível.
      }
      return { theme: nextTheme, hasManualPreference: true }
    })
  }, [])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
