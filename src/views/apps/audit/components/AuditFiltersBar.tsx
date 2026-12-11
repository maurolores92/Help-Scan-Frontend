import React from 'react'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Icon from 'src/@core/components/icon'
import TableSearchInput from 'src/components/common/TableSearchInput'
import { AuditActor, formatActorName } from '../hooks/useAuditActors'
import {
  ACTOR_TYPE_OPTIONS,
  AuditFilterOption,
  AuditFilters,
  PLATFORM_ACTION_OPTIONS,
  PLATFORM_CATEGORY_OPTIONS,
  TENANT_ACTION_OPTIONS,
  TENANT_CATEGORY_OPTIONS
} from '../utils/auditFilterOptions'

interface Props {
  filters: AuditFilters
  isSuperAdmin: boolean
  actors: AuditActor[]
  onChange: (patch: Partial<AuditFilters>) => void
  onClear: () => void
}

interface SelectFilterProps {
  label: string
  value: string
  allLabel: string
  options: AuditFilterOption[]
  onChange: (value: string) => void
}

const SelectFilter = ({ label, value, allLabel, options, onChange }: SelectFilterProps) => (
  <TextField select fullWidth size='small' label={label} value={value} onChange={e => onChange(e.target.value)}>
    <MenuItem value=''>{allLabel}</MenuItem>
    {options.map(option => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </TextField>
)

/** Filtros de la auditoría: búsqueda, origen (manual / Helpscan AI / sistema), usuario, acción, categoría y fechas. */
const AuditFiltersBar = ({ filters, isSuperAdmin, actors, onChange, onClear }: Props) => {
  const hasActiveFilters = Object.values(filters).some(Boolean)
  const actorOptions = actors.map(actor => ({ value: String(actor.id), label: formatActorName(actor) }))

  return (
    <Grid container spacing={4} sx={{ alignItems: 'center' }}>
      <Grid size={{ lg: 4, sm: 6, xs: 12 }}>
        <TableSearchInput
          fullWidth
          label='Buscar'
          placeholder='Usuario, descripción, ID...'
          value={filters.search}
          onChange={search => onChange({ search })}
        />
      </Grid>
      {!isSuperAdmin && (
        <Grid size={{ lg: 4, sm: 6, xs: 12 }}>
          <SelectFilter
            label='Origen'
            value={filters.actorType}
            allLabel='Manual, IA y sistema'
            options={ACTOR_TYPE_OPTIONS}
            onChange={actorType => onChange({ actorType, userId: actorType && actorType !== 'USER' ? '' : filters.userId })}
          />
        </Grid>
      )}
      <Grid size={{ lg: 4, sm: 6, xs: 12 }}>
        <SelectFilter
          label='Usuario'
          value={filters.userId}
          allLabel='Todos los usuarios'
          options={actorOptions}
          onChange={userId => onChange({ userId, actorType: userId ? 'USER' : filters.actorType })}
        />
      </Grid>
      <Grid size={{ lg: 3, sm: 6, xs: 12 }}>
        <SelectFilter
          label='Acción'
          value={filters.action}
          allLabel='Todas las acciones'
          options={isSuperAdmin ? PLATFORM_ACTION_OPTIONS : TENANT_ACTION_OPTIONS}
          onChange={action => onChange({ action })}
        />
      </Grid>
      <Grid size={{ lg: 3, sm: 6, xs: 12 }}>
        <SelectFilter
          label='Categoría'
          value={filters.entity}
          allLabel='Todas las categorías'
          options={isSuperAdmin ? PLATFORM_CATEGORY_OPTIONS : TENANT_CATEGORY_OPTIONS}
          onChange={entity => onChange({ entity })}
        />
      </Grid>
      <Grid size={{ lg: 2, sm: 6, xs: 12 }}>
        <TextField
          fullWidth
          size='small'
          type='date'
          label='Desde'
          value={filters.dateFrom}
          onChange={e => onChange({ dateFrom: e.target.value })}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: filters.dateTo || undefined } }}
        />
      </Grid>
      <Grid size={{ lg: 2, sm: 6, xs: 12 }}>
        <TextField
          fullWidth
          size='small'
          type='date'
          label='Hasta'
          value={filters.dateTo}
          onChange={e => onChange({ dateTo: e.target.value })}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: filters.dateFrom || undefined } }}
        />
      </Grid>
      <Grid size={{ lg: 2, sm: 12, xs: 12 }}>
        <Button
          fullWidth
          variant='tonal'
          color='secondary'
          disabled={!hasActiveFilters}
          startIcon={<Icon icon='tabler:filter-off' />}
          onClick={onClear}
        >
          Limpiar
        </Button>
      </Grid>
    </Grid>
  )
}

export default AuditFiltersBar
