# Reglas de Clean Code, Modularización y Arquitectura Base

> Estas reglas son obligatorias y se aplican a **TODO** el código escrito o modificado en este proyecto (Frontend Next.js + React + MUI).

---

## 1. Límites Estrictos de Tamaño de Archivos

| Tipo de Archivo | Límite Máximo | Acción al Superar el Límite |
| :--- | :--- | :--- |
| **Frontend Componente (`*.tsx`)** | **150 - 200 líneas** | Extraer partes visuales a subcomponentes en `components/`. Extraer lógica, estados y llamadas a hooks dedicados en `hooks/use*.ts`. |
| **Páginas de Next.js (`src/pages/*.tsx`)** | **30 - 50 líneas** | Deben ser *Thin Wrappers* que solo configuran ACL y renderizan la vista desde `src/views/`. |
| **Custom Hooks (`use*.ts`)** | **150 líneas** | Descomponer en hooks especializados por responsabilidad (ej: `useTechnicianDashboardData`, `useTechnicianWorkflow`). |

---

## 2. 🏕️ REGLA DEL BOY SCOUT (Refactorización Oportunista de Archivos Extensos)

> *"Si tocas un archivo largo, tu trabajo incluye dejarlo más corto y modular de lo que estaba."*

Cuando debas implementar una nueva funcionalidad o resolver un bug en un archivo que **YA supera los límites** (por ejemplo, un componente de 400 líneas o un hook que maneja demasiadas responsabilidades):
1. **QUEDA TERMINANTEMENTE PROHIBIDO seguir agregando lógica directamente en el archivo monolítico.**
2. **Estrategia de Extracción Inmediata:**
   - La nueva funcionalidad **DEBE** nacer en un subcomponente (`components/`) o en un hook dedicado (`hooks/use*.ts`).
   - El componente principal solo compone y delega:
     ```tsx
     // En el componente principal:
     const { values, submit, loading } = useDemoRequestForm('contact_section')
     return <DemoRequestForm values={values} onSubmit={submit} loading={loading} />
     ```
   - Si estás modificando un bloque existente dentro del archivo monolítico, extraelo al subcomponente o hook correspondiente.
3. De esta forma, cada intervención reduce la deuda técnica en lugar de agravarla.

---

## 3. Principios Generales de Clean Code
- **Patrón Early Return**: Usa siempre retornos tempranos (`early return`) en lugar de condicionales anidados lógicamente profundos (`if/else`) para maximizar la legibilidad.
- **Profundidad lógica máxima**: Evita el anidamiento profundo (máximo 2 a 3 niveles).
- **Evitar duplicación (DRY)**: Centraliza utilidades puras y de dominio.
- **Funciones Flecha**: Usa funciones flecha en lugar de declaraciones de función cuando sea posible.
- **Sin Nombres Basura**: Prohibido crear vertederos genéricos como `utils/common.ts` o `helpers/misc.ts`. Usa nombres que expresen contexto de negocio DDD (ej: `RouteSequenceCalculator`, `OrderTimelineFormatter`).

---

## 4. Separación de Responsabilidades (SoC)
- **No mezclar capas**:
  - Los componentes visuales de UI **NUNCA** contienen llamadas HTTP directas ni manipulación de estado compleja (delega en hooks `use*.ts` o en Redux).
- **Inmutabilidad y Funciones Puras**: Privilegia funciones puras sin efectos secundarios para cálculos, mapeos y filtros de datos.
