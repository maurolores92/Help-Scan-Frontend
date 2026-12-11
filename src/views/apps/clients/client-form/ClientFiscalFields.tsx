import React from 'react'
import { Control } from 'react-hook-form'
import ClientFormField from './ClientFormField'
import ClientFormSection from './ClientFormSection'
import { ClientFormValues } from './clientFormSchema'
import { IIBB_CONDITIONS, TAX_CONDITIONS, TAX_ID_TYPES } from './clientFormOptions'

/** 1. Identificación fiscal (AFIP / ARBA). */
const ClientFiscalFields = ({ control }: { control: Control<ClientFormValues> }) => (
  <ClientFormSection title='1. Identificación Fiscal (AFIP / ARBA)'>
    <ClientFormField
      control={control}
      name='name'
      label='Razón Social / Nombre Completo'
      placeholder='Ej: Aguerre María Mercedes / Ferretería Norte S.A.'
      sm={8}
      required
    />
    <ClientFormField control={control} name='erpCode' label='Código ERP / Interno' placeholder='Ej: CLI-0045' sm={4} />
    <ClientFormField control={control} name='tradeName' label='Nombre de Fantasía / Comercial' placeholder='Opcional' sm={6} />
    <ClientFormField control={control} name='taxIdType' label='Tipo Clave' sm={2} options={TAX_ID_TYPES} emptyOptionLabel='Auto' />
    <ClientFormField
      control={control}
      name='taxId'
      label='CUIT / CUIL'
      placeholder='Ej: 27-30405060-7 (opcional si aún no figura)'
      sm={4}
    />
    <ClientFormField control={control} name='taxCondition' label='Condición frente al IVA' sm={4} options={TAX_CONDITIONS} />
    <ClientFormField control={control} name='iibbCondition' label='Condición IIBB' sm={4} options={IIBB_CONDITIONS} />
    <ClientFormField control={control} name='iibbNumber' label='N° Ingresos Brutos (IIBB)' placeholder='Ej: 901-123456-7' sm={4} />
  </ClientFormSection>
)

export default ClientFiscalFields
