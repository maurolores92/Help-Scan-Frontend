import { useSyncExternalStore } from 'react'

const subscribeNoop = () => () => undefined

/**
 * `true` en el navegador y `false` durante el render del servidor (y la hidratación).
 * Reemplaza el patrón `useEffect(() => setMounted(true), [])` sin setState en efectos.
 */
export const useIsClient = (): boolean =>
  useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  )
