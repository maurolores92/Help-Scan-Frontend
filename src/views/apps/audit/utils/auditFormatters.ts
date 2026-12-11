import { ThemeColor } from 'src/@core/layouts/types'

/** Nombre con el que el backend registra las acciones ejecutadas por la IA. */
export const AI_ACTOR_NAME = 'Helpscan AI'

export type AuditActorType = 'USER' | 'AI' | 'SYSTEM'

export const actionColors: Record<string, string> = {
  CREATE: 'success',
  UPDATE: 'warning',
  DELETE: 'error',
  UPLOAD: 'info',
  PROCESS_DOCUMENT: 'success',
  AI_QUERY: 'primary',
  LOGIN: 'info',
  LOGOUT: 'secondary',
  READ: 'secondary',
  STATUS_CHANGE: 'primary',
  VALIDATE: 'success',
  REJECT: 'error',
  LINK: 'info',
  UNLINK: 'warning'
}

export const actionLabels: Record<string, string> = {
  CREATE: 'Creación',
  UPDATE: 'Actualización',
  DELETE: 'Eliminación',
  UPLOAD: 'Carga de PDF',
  PROCESS_DOCUMENT: 'Extracción IA',
  AI_QUERY: 'Consulta IA',
  LOGIN: 'Inicio de sesión',
  LOGOUT: 'Cierre de sesión',
  READ: 'Consulta',
  STATUS_CHANGE: 'Cambio de estado',
  VALIDATE: 'Validación',
  REJECT: 'Rechazo',
  LINK: 'Asociación',
  UNLINK: 'Desasociación'
}

export const formatEntityCategory = (entity?: string): string => {
  if (!entity) return '-'
  const normalized = entity.toLowerCase().trim()

  const map: Record<string, string> = {
    document: 'Documentos PDF',
    documents: 'Documentos PDF',
    user: 'Usuarios',
    users: 'Usuarios',
    role: 'Roles',
    roles: 'Roles',
    permission: 'Permisos',
    permissions: 'Permisos',
    company: 'Empresas',
    companies: 'Empresas',
    plan: 'Planes y Cupos',
    plans: 'Planes y Cupos',
    notification: 'Notificaciones',
    notifications: 'Notificaciones',
    client: 'Clientes y Proveedores',
    clients: 'Clientes y Proveedores',
    documentlink: 'Asociaciones',
    document_links: 'Asociaciones',
    ftpdevice: 'Equipos HP / FTP',
    companyemailchannel: 'Canal de Correo',
    emailmessage: 'Correo recibido',
    companywhatsappchannel: 'Canal de WhatsApp',
    whatsappmessage: 'Mensaje de WhatsApp',
    companytelegramchannel: 'Canal de Telegram',
    telegrammessage: 'Mensaje de Telegram',
    auth: 'Autenticación',
    session: 'Sesión'
  }

  if (map[normalized]) {
    return map[normalized]
  }

  return entity
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase())
}

export const splitDateAndTime = (dateStr?: string | Date): { date: string; time: string } => {
  if (!dateStr) return { date: '-', time: '-' }
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return { date: '-', time: '-' }

    const date = d.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })

    const time = `${d.toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })} hs`

    return { date, time }
  } catch {
    return { date: '-', time: '-' }
  }
}

/** Origen del evento; los registros anteriores a `actorType` se deducen por la presencia de usuario. */
export const resolveActorType = (audit: any): AuditActorType => {
  if (audit?.actorType) return audit.actorType
  if (audit?.userName === AI_ACTOR_NAME) return 'AI'

  return audit?.userId ? 'USER' : 'SYSTEM'
}

export const actorTypeMeta: Record<AuditActorType, { label: string; icon: string; color: ThemeColor }> = {
  USER: { label: 'Manual', icon: 'tabler:hand-click', color: 'primary' },
  AI: { label: AI_ACTOR_NAME, icon: 'tabler:sparkles', color: 'info' },
  SYSTEM: { label: 'Sistema', icon: 'tabler:settings-automation', color: 'secondary' }
}

export interface AuditActorInfo {
  type: AuditActorType
  name: string
  subtitle: string
  roleName: string
  roleSlug: string | null
}

/** Datos del autor de un evento listos para mostrar (persona, Helpscan AI o sistema). */
export const resolveAuditActor = (audit: any): AuditActorInfo => {
  const type = resolveActorType(audit)

  if (type === 'AI') {
    return { type, name: AI_ACTOR_NAME, subtitle: 'Acción automática de IA', roleName: 'Inteligencia Artificial', roleSlug: null }
  }

  if (type === 'SYSTEM') {
    return { type, name: 'Sistema', subtitle: 'Proceso automático', roleName: 'Sistema', roleSlug: null }
  }

  const fullName = audit.user ? `${audit.user.name || ''} ${audit.user.lastName || ''}`.trim() : ''

  return {
    type,
    name: fullName || audit.userName || `Usuario #${audit.userId}`,
    subtitle: audit.user?.email || '-',
    roleName: audit.user?.role?.name || 'Sin rol',
    roleSlug: audit.user?.role?.slug || null
  }
}

export const roleMeta: Record<string, { icon: string; color: ThemeColor }> = {
  superadmin: { icon: 'tabler:star', color: 'error' },
  company_admin: { icon: 'tabler:building-shield', color: 'warning' },
  admin: { icon: 'tabler:device-laptop', color: 'success' },
  user: { icon: 'tabler:user', color: 'primary' }
}

/** Ícono y color del rol del actor; la IA y el sistema tienen los suyos propios. */
export const resolveRoleMeta = (actor: AuditActorInfo): { icon: string; color: ThemeColor } => {
  if (actor.type !== 'USER') return { icon: actorTypeMeta[actor.type].icon, color: actorTypeMeta[actor.type].color }

  return roleMeta[actor.roleSlug || 'user'] || roleMeta.user
}

/** El payload se guarda como JSON en texto; devuelve el objeto o el texto crudo si no parsea. */
export const parseAuditPayload = (payload: unknown): any => {
  if (!payload || typeof payload !== 'string') return payload ?? null
  try {
    return JSON.parse(payload)
  } catch {
    return payload
  }
}
