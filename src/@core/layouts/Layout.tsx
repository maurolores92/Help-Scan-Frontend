// ** React Import
import { useEffect, useRef } from 'react'

// ** Type Import
import { LayoutProps } from 'src/@core/layouts/types'

// ** Layout Components
import VerticalLayout from './VerticalLayout'

const Layout = (props: LayoutProps) => {
  // ** Props
  const { hidden, children, settings, saveSettings } = props

  // ** Ref
  const isCollapsed = useRef(settings.navCollapsed)

  // En pantallas chicas el menú se abre como overlay: se expande mientras tanto y, al volver
  // a pantalla grande, se restaura el estado colapsado que había elegido el usuario.
  useEffect(() => {
    if (hidden) {
      if (settings.navCollapsed) {
        saveSettings({ ...settings, navCollapsed: false })
        isCollapsed.current = true
      }

      return
    }

    if (isCollapsed.current) {
      saveSettings({ ...settings, navCollapsed: true })
      isCollapsed.current = false
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden])

  return <VerticalLayout {...props}>{children}</VerticalLayout>
}

export default Layout
