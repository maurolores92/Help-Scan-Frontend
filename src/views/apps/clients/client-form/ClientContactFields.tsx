import React from 'react'
import { Control } from 'react-hook-form'
import ClientFormField from './ClientFormField'
import ClientFormSection from './ClientFormSection'
import { ClientFormValues } from './clientFormSchema'
import { ARG_PROVINCES } from './clientFormOptions'

/** 2. Domicilio y contacto. */
const ClientContactFields = ({ control }: { control: Control<ClientFormValues> }) => (
  <ClientFormSection title='2. Domicilio y Contacto'>
    <ClientFormField control={control} name='address' label='Domicilio Fiscal / Calle y Altura' placeholder='Ej: Av. Colón 1234' sm={6} />
    <ClientFormField control={control} name='city' label='Localidad / Ciudad' placeholder='Ej: Mar del Plata' sm={3} />
    <ClientFormField control={control} name='province' label='Provincia' sm={3} options={ARG_PROVINCES} />
    <ClientFormField control={control} name='postalCode' label='Código Postal (CP/CPA)' placeholder='Ej: 7600' sm={3} />
    <ClientFormField control={control} name='country' label='País' placeholder='Ej: Argentina' sm={3} />
    <ClientFormField
      control={control}
      name='contactName'
      label='Persona de Contacto / Responsable'
      placeholder='Ej: Marcela / Administración'
      sm={6}
    />
    <ClientFormField
      control={control}
      name='email'
      type='email'
      label='Correo Electrónico'
      placeholder='administracion@cliente.com.ar'
      sm={4}
    />
    <ClientFormField control={control} name='phone' label='Teléfono Principal' placeholder='Ej: +54 9 223 555-1234' sm={4} />
    <ClientFormField control={control} name='secondaryPhone' label='WhatsApp / Tel. Alternativo' placeholder='Opcional' sm={4} />
  </ClientFormSection>
)

export default ClientContactFields
