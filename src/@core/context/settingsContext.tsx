// ** React Imports
import { createContext, useMemo, useState, ReactNode } from 'react'

// ** MUI Imports
import { Direction } from '@mui/material'

// ** ThemeConfig Import
import themeConfig from 'src/configs/themeConfig'

// ** Hooks
import { useIsClient } from 'src/hooks/useIsClient'

// ** Types Import
import { Skin, Mode, AppBar, Footer, ThemeColor, ContentWidth, VerticalNavToggle } from 'src/@core/layouts/types'

export type Settings = {
  skin: Skin
  mode: Mode
  appBar?: AppBar
  footer?: Footer
  navHidden?: boolean // navigation menu
  appBarBlur: boolean
  direction: Direction
  navCollapsed: boolean
  themeColor: ThemeColor
  contentWidth: ContentWidth
  verticalNavToggleType: VerticalNavToggle
  toastPosition?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
}

export type PageSpecificSettings = Partial<Settings>

export type SettingsContextValue = {
  settings: Settings
  saveSettings: (updatedSettings: Settings) => void
}

interface SettingsProviderProps {
  children: ReactNode
  pageSettings?: PageSpecificSettings | void
}

const initialSettings: Settings = {
  themeColor: 'primary',
  mode: themeConfig.mode,
  skin: themeConfig.skin,
  footer: themeConfig.footer,
  appBar: themeConfig.appBar,
  direction: themeConfig.direction,
  navHidden: themeConfig.navHidden,
  appBarBlur: themeConfig.appBarBlur,
  navCollapsed: themeConfig.navCollapsed,
  contentWidth: themeConfig.contentWidth,
  toastPosition: themeConfig.toastPosition,
  verticalNavToggleType: themeConfig.verticalNavToggleType
}

/**
 * Preferencias que el usuario puede cambiar desde la UI y que se guardan en el navegador:
 * el modo claro/oscuro (ModeToggler) y el menú colapsado (botón del encabezado del menú).
 * El resto (skin, color, dirección, etc.) sale siempre de themeConfig: antes se editaba desde
 * el Customizer, que se eliminó, así que se ignoran los valores que hayan quedado guardados.
 */
type PersistedSettings = Pick<Settings, 'mode' | 'navCollapsed'>

const SETTINGS_STORAGE_KEY = 'settings'

const restoreSettings = (): Settings => {
  try {
    const storedData = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!storedData) return initialSettings

    const stored = JSON.parse(storedData) as Partial<PersistedSettings>

    return {
      ...initialSettings,
      mode: stored.mode ?? initialSettings.mode,
      navCollapsed: typeof stored.navCollapsed === 'boolean' ? stored.navCollapsed : initialSettings.navCollapsed
    }
  } catch (err) {
    console.error(err)

    return initialSettings
  }
}

const storeSettings = (settings: Settings) => {
  const persisted: PersistedSettings = { mode: settings.mode, navCollapsed: settings.navCollapsed }
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(persisted))
}

// ** Create Context
export const SettingsContext = createContext<SettingsContextValue>({
  saveSettings: () => null,
  settings: initialSettings
})

export const SettingsProvider = ({ children, pageSettings }: SettingsProviderProps) => {
  const isClient = useIsClient()

  // Configuración elegida por el usuario en esta sesión (null = la guardada en el navegador o la inicial).
  const [savedSettings, setSavedSettings] = useState<Settings | null>(null)
  const restoredSettings = useMemo(() => (isClient ? restoreSettings() : null), [isClient])

  const settings = useMemo(() => {
    const base = savedSettings ?? restoredSettings ?? initialSettings

    return pageSettings ? { ...base, ...pageSettings } : base
  }, [savedSettings, restoredSettings, pageSettings])

  const saveSettings = (updatedSettings: Settings) => {
    storeSettings(updatedSettings)
    setSavedSettings(updatedSettings)
  }

  return <SettingsContext.Provider value={{ settings, saveSettings }}>{children}</SettingsContext.Provider>
}

export const SettingsConsumer = SettingsContext.Consumer
