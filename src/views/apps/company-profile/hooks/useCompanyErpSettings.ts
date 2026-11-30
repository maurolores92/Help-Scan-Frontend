import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import apiConnector from 'src/services/api.service'
import { useAuth } from 'src/hooks/useAuth'
import { CompanyErpSettings, CompanyErpSystem, getErpSystemLabel } from 'src/types/apps/erpTypes'

const ERP_SETTINGS_ENDPOINT = '/companies/my-profile/erp'

/**
 * Lee y actualiza el sistema ERP de la empresa. Al guardar, sincroniza el usuario en sesión
 * para que la bóveda de documentos muestre de inmediato los botones del nuevo ERP.
 */
export const useCompanyErpSettings = () => {
  const { user, setUser } = useAuth()
  const [erpSystem, setErpSystem] = useState<CompanyErpSystem | null>(null)
  const [loading, setLoading] = useState(true)

  const loadSettings = useCallback(async () => {
    setLoading(true)
    try {
      const res: CompanyErpSettings = await apiConnector.get(ERP_SETTINGS_ENDPOINT)
      setErpSystem(res?.erpSystem ?? null)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'No se pudo cargar el sistema ERP de la empresa')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  const saveSettings = useCallback(
    async (nextErpSystem: CompanyErpSystem | null) => {
      try {
        const res: CompanyErpSettings = await apiConnector.patch(ERP_SETTINGS_ENDPOINT, { erpSystem: nextErpSystem })
        const saved = res?.erpSystem ?? null
        setErpSystem(saved)
        if (user && user.company && typeof user.company === 'object') {
          setUser({ ...user, company: { ...user.company, erpSystem: saved } })
        }
        toast.success(
          saved ? `Sistema ERP configurado: ${getErpSystemLabel(saved)}` : 'Se quitó el sistema ERP de la empresa'
        )
      } catch (err: any) {
        toast.error(err?.response?.data?.message || err?.message || 'No se pudo guardar el sistema ERP')
      }
    },
    [setUser, user]
  )

  return { erpSystem, loading, saveSettings }
}
