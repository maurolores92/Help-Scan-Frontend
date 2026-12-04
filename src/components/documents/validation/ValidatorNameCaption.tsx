import Typography from '@mui/material/Typography'

interface ValidatorNameCaptionProps {
  name: string | null
}

/** Nombre del usuario que validó, en letra chica debajo del ícono o chip de "Validado". */
const ValidatorNameCaption = ({ name }: ValidatorNameCaptionProps) => {
  if (!name) return null

  return (
    <Typography
      variant='caption'
      color='text.secondary'
      noWrap
      title={name}
      sx={{ display: 'block', maxWidth: '100%', fontSize: '0.65rem', lineHeight: 1.2, textAlign: 'center' }}
    >
      {name}
    </Typography>
  )
}

export default ValidatorNameCaption
