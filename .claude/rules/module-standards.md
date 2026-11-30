# Estándar Obligatorio (Frontend): Todo Módulo Nuevo Debe Tener su Contraparte Completa

> Esta regla se aplica **siempre** al crear o modificar un módulo del portal.
> Cada módulo del backend (NestJS, repo `backend`) debe tener su contraparte frontend. El checklist de auditoría, permisos y notificaciones del lado servidor vive en `backend/.claude/rules/module-standards.md`.

---

## ✅ CHECKLIST OBLIGATORIO — FRONTEND

Cada módulo backend debe tener su contraparte frontend. El agente **DEBE** crear:

### 1. TIPOS TypeScript
- [ ] `src/types/apps/<nombre>Types.ts` con la interfaz principal de la entidad

### 2. SERVICIO API
- [ ] Los thunks del Redux slice usan `apiConnector` de `src/services/api.service`
- [ ] Endpoints alineados con los del backend (`/api/<nombre>`)

### 3. REDUX SLICE
- [ ] `src/store/apps/<nombre>/index.ts` con `createAsyncThunk` para cada operación CRUD
- [ ] Slice registrado en `src/store/index.ts`

### 4. VIEWS / COMPONENTS
- [ ] Estructura: `src/views/apps/<nombre>/list/` y opcionalmente `view/`
- [ ] Componentes: `<Nombre>ListView`, `Add<Nombre>Drawer`, `TableHeader`
- [ ] Usar **MUI** para todos los componentes (no HTML nativo)
- [ ] Formularios con **react-hook-form** + **yup** + `Controller` de MUI
- [ ] Confirmación de eliminación con `ConfirmDialog`
- [ ] Feedback con `toast` de `react-hot-toast`
- [ ] Verificar permisos con `AbilityContext` / `Can` antes de mostrar acciones

### 5. PÁGINA (Pages Router - En Inglés Obligatorio)
- [ ] `src/pages/<name>/index.tsx` → nombre de ruta en inglés kebab-case (`service-orders`, `clients`, `machines`, etc.). Solo importa y renderiza la view.
- [ ] `src/pages/<name>/[id].tsx` → si tiene vista de detalle.
- [ ] Queda estrictamente prohibido crear rutas o páginas con nombres en español.
- [ ] Cada página tiene `Page.acl = { action: 'read', subject: '<name>' }`

### 6. NAVEGACIÓN
- [ ] Entrada agregada en `src/navigation/vertical/index.ts`
- [ ] Usa `action` y `subject` que coinciden con los permisos del backend

---

## Estructura de Archivos por Módulo

```
src/
  ├── types/apps/<nombre>Types.ts
  ├── store/apps/<nombre>/index.ts
  ├── views/apps/<nombre>/
  │   ├── list/
  │   │   ├── <Nombre>ListView.tsx
  │   │   ├── Add<Nombre>Drawer.tsx
  │   │   └── TableHeader.tsx
  │   └── view/                 (si tiene detalle)
  │       └── <Nombre>DetailLeft.tsx
  └── pages/<nombre>/
      ├── index.tsx             ← .acl configurado
      └── [id].tsx              (si tiene detalle)
```

---

## ⚠️ El agente NUNCA debe:
- Mostrar acciones de escritura sin verificar permisos con `AbilityContext` / `Can`
- Usar HTML nativo (`<button>`, `<input>`) cuando existe un componente MUI equivalente
- Mezclar lógica de negocio dentro de los componentes de vista (usar hooks o Redux)
- Crear formularios sin react-hook-form + yup
- Crear páginas, rutas, componentes, hooks o variables en español (deben nombrarse estrictamente en inglés; solo se admite español si el campo proviene de un contrato con el backend o terminología fiscal AFIP)

---

## Skills de Referencia

- **UI / Componentes**: activar skill `interface-design` o `material-ui`
- **Formularios**: activar skill `react-hook-form`
- **Refactor / tamaño de archivos**: activar skill `frontend-clean-code-refactor`
- **Next.js**: activar skill `next-best-practices`
