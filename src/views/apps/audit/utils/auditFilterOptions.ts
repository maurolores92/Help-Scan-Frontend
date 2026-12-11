export interface AuditFilterOption {
  value: string
  label: string
}

export interface AuditFilters {
  search: string
  action: string
  entity: string
  actorType: string
  userId: string
  dateFrom: string
  dateTo: string
}

export const EMPTY_AUDIT_FILTERS: AuditFilters = {
  search: '',
  action: '',
  entity: '',
  actorType: '',
  userId: '',
  dateFrom: '',
  dateTo: ''
}

export const TENANT_CATEGORY_OPTIONS: AuditFilterOption[] = [
  { value: 'Document', label: 'Documentos PDF' },
  { value: 'DocumentLink', label: 'Asociaciones de documentos' },
  { value: 'Client', label: 'Clientes y Proveedores' },
  { value: 'User', label: 'Usuarios' },
  { value: 'Role', label: 'Roles' },
  { value: 'FtpDevice', label: 'Equipos HP / FTP' },
  { value: 'Channel', label: 'Canales (Correo, WhatsApp, Telegram)' }
]

export const PLATFORM_CATEGORY_OPTIONS: AuditFilterOption[] = [
  { value: 'Company', label: 'Empresas' },
  { value: 'Plan', label: 'Planes y Cupos' },
  { value: 'Permission', label: 'Permisos' },
  { value: 'Notification', label: 'Notificaciones' }
]

export const TENANT_ACTION_OPTIONS: AuditFilterOption[] = [
  { value: 'CREATE', label: 'Creación' },
  { value: 'UPDATE', label: 'Modificación' },
  { value: 'DELETE', label: 'Eliminación' },
  { value: 'VALIDATE', label: 'Validación de documento' },
  { value: 'REJECT', label: 'Rechazo de documento' },
  { value: 'LINK', label: 'Asociación de documentos' },
  { value: 'UNLINK', label: 'Desasociación de documentos' },
  { value: 'UPLOAD', label: 'Carga de PDF' },
  { value: 'PROCESS_DOCUMENT', label: 'Extracción IA' },
  { value: 'AI_QUERY', label: 'Consulta IA' },
  { value: 'STATUS_CHANGE', label: 'Cambio de estado' },
  { value: 'DOWNLOAD', label: 'Descarga' },
  { value: 'LOGIN', label: 'Inicio de sesión' },
  { value: 'LOGOUT', label: 'Cierre de sesión' }
]

export const PLATFORM_ACTION_OPTIONS: AuditFilterOption[] = [
  { value: 'CREATE', label: 'Creación' },
  { value: 'UPDATE', label: 'Modificación' },
  { value: 'DELETE', label: 'Eliminación' },
  { value: 'STATUS_CHANGE', label: 'Cambio de estado' },
  { value: 'LOGIN', label: 'Inicio de sesión' },
  { value: 'LOGOUT', label: 'Cierre de sesión' }
]

export const ACTOR_TYPE_OPTIONS: AuditFilterOption[] = [
  { value: 'USER', label: 'Manual (usuarios)' },
  { value: 'AI', label: 'Helpscan AI' },
  { value: 'SYSTEM', label: 'Sistema' }
]
