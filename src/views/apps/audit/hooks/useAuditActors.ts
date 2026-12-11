import { useEffect, useState } from 'react'
import apiConnector from 'src/services/api.service'

export interface AuditActor {
  id: number
  name?: string | null
  lastName?: string | null
  email?: string | null
}

/** Usuarios que pueden figurar como autores en el filtro "Usuario" de la auditoría. */
export const useAuditActors = () => {
  const [actors, setActors] = useState<AuditActor[]>([])

  useEffect(() => {
    let active = true
    apiConnector
      .get<AuditActor[]>('/audit/actors')
      .then(data => {
        if (active) setActors(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (active) setActors([])
      })

    return () => {
      active = false
    }
  }, [])

  return actors
}

export const formatActorName = (actor: AuditActor) =>
  [actor.name, actor.lastName].filter(Boolean).join(' ') || actor.email || `Usuario #${actor.id}`
