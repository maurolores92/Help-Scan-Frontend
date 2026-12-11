import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { alpha, Theme } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'

export type ConciliationPillTone = 'success' | 'warning' | 'info' | 'muted'

const resolvePalette = (theme: Theme, tone: ConciliationPillTone) => {
  if (tone === 'muted') {
    return {
      bg: theme.palette.action.hover,
      hoverBg: theme.palette.action.selected,
      fg: theme.palette.text.secondary,
      pillBg: alpha(theme.palette.text.primary, 0.1)
    }
  }
  const color = theme.palette[tone]

  return {
    bg: alpha(color.main, tone === 'info' ? 0.12 : 0.13),
    hoverBg: alpha(color.main, tone === 'info' ? 0.2 : 0.22),
    fg: theme.palette.mode === 'dark' ? color.light : color.dark,
    pillBg: alpha(color.main, 0.22)
  }
}

interface Props {
  tone: ConciliationPillTone
  icon: string
  label: string
  count?: number
  clickable: boolean
}

/** Badge suave de la celda de conciliación (estado + contador opcional de asociados). */
const ConciliationPill = ({ tone, icon, label, count, clickable }: Props) => (
  <Box
    sx={theme => {
      const palette = resolvePalette(theme, tone)

      return {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.55,
        px: 1.1,
        py: 0.35,
        borderRadius: '999px',
        bgcolor: palette.bg,
        color: palette.fg,
        maxWidth: '100%',
        transition: 'background-color 0.15s ease',
        '&:hover': clickable ? { bgcolor: palette.hoverBg } : undefined
      }
    }}
  >
    <Icon icon={icon} fontSize={13} style={{ flexShrink: 0 }} />
    <Typography
      component='span'
      variant='caption'
      noWrap
      sx={{ fontSize: '0.69rem', fontWeight: tone === 'muted' ? 600 : 700, lineHeight: 1.2, color: 'inherit' }}
    >
      {label}
    </Typography>
    {count !== undefined && count > 0 && (
      <Box
        component='span'
        sx={theme => ({
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 16,
          height: 16,
          px: 0.45,
          borderRadius: '999px',
          fontSize: '0.62rem',
          fontWeight: 700,
          lineHeight: 1,
          bgcolor: resolvePalette(theme, tone).pillBg,
          color: 'inherit'
        })}
      >
        {count}
      </Box>
    )}
  </Box>
)

export default ConciliationPill
