import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { DocumentFiscalDirection } from 'src/store/apps/documents'

const parseClientId = (raw: unknown): number | undefined => {
  const parsed = Number(raw)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
}

/**
 * Filtros y paginación de la Bóveda. El cliente puede venir en la URL (`?clientId=`):
 * si la URL cambia, el filtro se actualiza y se vuelve a la primera página.
 */
export const useDocumentFilters = (lockedFiscalDirection?: DocumentFiscalDirection) => {
  const router = useRouter()
  const queryClientId = parseClientId(router.query.clientId)

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [documentType, setDocumentType] = useState('')
  const [circuitStatus, setCircuitStatus] = useState<'' | 'COMPLETE' | 'INCOMPLETE'>('')
  const [purchaseOrderNumber, setPurchaseOrderNumber] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [status, setStatus] = useState('')
  const [fiscalDirection, setFiscalDirection] = useState<string>(lockedFiscalDirection ?? '')
  const [source, setSource] = useState('')
  const [userIdFilter, setUserIdFilter] = useState<number | ''>('')
  const [clientIdFilter, setClientIdFilter] = useState<number | undefined>(queryClientId)
  const [trackedQueryClientId, setTrackedQueryClientId] = useState<number | undefined>(queryClientId)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  // Ajuste de estado al cambiar la URL (patrón recomendado por React en lugar de un efecto).
  if (queryClientId !== trackedQueryClientId) {
    setTrackedQueryClientId(queryClientId)
    if (queryClientId !== clientIdFilter) {
      setClientIdFilter(queryClientId)
      setPage(0)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput)
      setPage(0)
    }, 350)

    return () => clearTimeout(timer)
  }, [searchInput])

  const clearClientFilter = useCallback(() => {
    setClientIdFilter(undefined)
    setPage(0)
    if (router.query.clientId) {
      const nextQuery = { ...router.query }
      delete nextQuery.clientId
      router.replace({ pathname: router.pathname, query: nextQuery }, undefined, { shallow: true })
    }
  }, [router])

  const resetFilters = () => {
    setSearchInput('')
    setDebouncedSearch('')
    setDocumentType('')
    setCircuitStatus('')
    setPurchaseOrderNumber('')
    setDateFrom('')
    setDateTo('')
    setStatus('')
    setFiscalDirection(lockedFiscalDirection ?? '')
    setSource('')
    setUserIdFilter('')
    clearClientFilter()
    setPage(0)
  }

  const hasActiveFilters = Boolean(
    searchInput ||
      documentType ||
      circuitStatus ||
      purchaseOrderNumber ||
      dateFrom ||
      dateTo ||
      (fiscalDirection && !lockedFiscalDirection) ||
      source ||
      userIdFilter ||
      clientIdFilter
  )

  return {
    searchInput,
    setSearchInput,
    debouncedSearch,
    documentType,
    setDocumentType,
    circuitStatus,
    setCircuitStatus,
    purchaseOrderNumber,
    setPurchaseOrderNumber,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    status,
    setStatus,
    fiscalDirection,
    setFiscalDirection,
    source,
    setSource,
    userIdFilter,
    setUserIdFilter,
    clientIdFilter,
    clearClientFilter,
    page,
    setPage,
    pageSize,
    setPageSize,
    resetFilters,
    hasActiveFilters
  }
}

export type DocumentFilters = ReturnType<typeof useDocumentFilters>
