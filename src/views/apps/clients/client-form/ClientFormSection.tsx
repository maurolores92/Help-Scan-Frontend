import React from 'react'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

/** Bloque titulado del formulario (identificación, contacto, condiciones comerciales). */
const ClientFormSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <>
    <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1.5, color: 'primary.main' }}>
      {title}
    </Typography>
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {children}
    </Grid>
  </>
)

export default ClientFormSection
