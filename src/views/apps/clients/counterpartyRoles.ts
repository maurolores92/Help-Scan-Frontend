export type CounterpartyRole = 'customer' | 'supplier'

export interface CounterpartyRoleConfig {
  role: CounterpartyRole
  title: string
  subheader: string
  singular: string
  icon: string
  basePath: string
}

/**
 * Clientes y Proveedores comparten la misma entidad (contraparte) con marcas `isCustomer` / `isSupplier`.
 * Esta configuración adapta textos y rutas de las vistas reutilizadas.
 */
export const COUNTERPARTY_ROLES: Record<CounterpartyRole, CounterpartyRoleConfig> = {
  customer: {
    role: 'customer',
    title: 'Clientes',
    subheader: 'Cartera de clientes por CUIT / CUIL con asociación automática de comprobantes emitidos',
    singular: 'cliente',
    icon: 'tabler:address-book',
    basePath: '/clients'
  },
  supplier: {
    role: 'supplier',
    title: 'Proveedores',
    subheader:
      'Proveedores detectados automáticamente en los comprobantes recibidos (facturas, notas, tickets, remitos)',
    singular: 'proveedor',
    icon: 'tabler:building-store',
    basePath: '/suppliers'
  }
}
