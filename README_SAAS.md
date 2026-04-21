# SaaS Nombre de Negocio - Arquitectura Multi-tenant

Esta es la nueva arquitectura rediseñada para convertir Nombre de Negocio en un SaaS multi-negocio profesional.

## 🚀 Pilares de la Arquitectura

### 1. Aislamiento de Datos (Multi-tenancy)
- **Estrategia**: Una sola base de datos, múltiples esquemas lógicos usando `organization_id`.
- **Seguridad**: Implementación estricta de **Row Level Security (RLS)** en Supabase.
- **Identidad**: Cada usuario (`profile`) está vinculado a una `organization_id`.

### 2. Branding Dinámico
- El frontend detecta la organización (vía subdominio o login) y carga su configuración desde la tabla `branding`.
- Los colores se aplican dinámicamente usando **CSS Variables** inyectadas por `BrandingService.js` y consumidas por Tailwind.

### 3. Feature Flags (Planes)
- Las funcionalidades (chat, pagos, reportes) se activan/desactivan por organización.
- El `FeatureFlagService.js` permite verificar permisos en el frontend: `if (FeatureFlags.isEnabled('chat')) { ... }`.

### 4. Estructura de Proyecto Modular
```text
/src
  /core         - Cliente Supabase, Auth, Estado Global.
  /services     - Lógica de negocio pura (Branding, Features, Notificaciones).
  /modules      - Unidades funcionales (SuperAdmin, Dashboard, Onboarding).
  /components   - Componentes Alpine.js reutilizables.
  /themes       - Configuración de Tailwind y estilos dinámicos.
```

## 🛠️ Cómo Implementar un Nuevo Módulo SaaS

1. **DB**: Añadir `organization_id uuid references organizations(id)` a la nueva tabla.
2. **RLS**: Aplicar la política de aislamiento:
   ```sql
   create policy "Tenant Isolation" on public.mi_tabla
   for all using (organization_id = get_my_org_id());
   ```
3. **Frontend**: Usar el `SupabaseClient` centralizado para que el `organization_id` se incluya en las consultas o se filtre automáticamente por RLS.

## 📈 Roadmap de Producción

1. **Fase 1**: Ejecutar `saas_schema.sql` y `rls_examples.sql` en Supabase.
2. **Fase 2**: Migrar datos existentes a la primera organización "Nombre de Negocio Original".
3. **Fase 3**: Implementar el flujo de `onboarding.html` para nuevos clientes.
4. **Fase 4**: Configurar dominios Wildcard (*.tuapp.com) en el hosting.

## 🔑 Gestión de Super Admin

Para acceder al [super-admin-dashboard.html](file:///c:/Users/digitacionlab/Pictures/DIGITAL/super-admin-dashboard.html), un usuario debe estar en la tabla `super_admins`. 

Ejecuta este SQL para promover al primer administrador:
```sql
insert into public.super_admins (user_id) values ('UUID_DEL_USUARIO');
```

---
*Diseñado para ser escalable, seguro y listo para el mercado.*
