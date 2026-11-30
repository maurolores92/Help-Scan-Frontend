export type CompanyErpSystem = 'TANGO' | 'BEJERMAN' | 'SOFTLAND'

export const COMPANY_ERP_SYSTEM_OPTIONS: { value: CompanyErpSystem; label: string }[] = [
  { value: 'TANGO', label: 'Tango' },
  { value: 'BEJERMAN', label: 'Bejerman' },
  { value: 'SOFTLAND', label: 'Softland' }
]

export const getErpSystemLabel = (erpSystem?: string | null): string =>
  COMPANY_ERP_SYSTEM_OPTIONS.find(opt => opt.value === erpSystem)?.label || erpSystem || 'ERP'

export interface CompanyErpSettings {
  erpSystem: CompanyErpSystem | null
}

export interface ErpExportResult {
  message: string
  documentId: number
  erpSystem: CompanyErpSystem
  erpExportedAt: string
  erpExportedByUserId: number
  demoMode: true
}
