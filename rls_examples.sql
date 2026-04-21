-- ============================================================
-- RLS POLICIES FOR MULTI-TENANCY
-- ============================================================

-- 1. Helper function for Organization ID (Review)
create or replace function public.get_my_org_id()
returns uuid language sql security definer stable as $$
  select organization_id from public.profiles where id = auth.uid() limit 1;
$$;

-- 2. Helper function for Role checking
create or replace function public.has_permission(p_permission text)
returns boolean language plpgsql security definer stable as $$
declare
  v_permissions jsonb;
begin
  select r.permissions into v_permissions
  from public.profiles p
  join public.roles r on p.role_id = r.id
  where p.id = auth.uid();
  
  return v_permissions ? p_permission;
end;
$$;

-- 3. Applying RLS to Business Tables (Students Example)
-- We remove old policies first
drop policy if exists "students_staff" on public.students;
drop policy if exists "students_teacher" on public.students;
drop policy if exists "students_parent_own" on public.students;

-- Single Unified Policy for Tenant Isolation
create policy "Tenant Isolation: Students"
  on public.students
  for all
  using (organization_id = get_my_org_id())
  with check (organization_id = get_my_org_id());

-- Add granular permission checks on top of isolation
create policy "Permission Check: Delete Students"
  on public.students
  for delete
  using (
    organization_id = get_my_org_id() 
    and has_permission('students.delete')
  );

-- 4. RLS for Branding (Publicly readable by slug for login screen)
create policy "Branding is readable by organization slug"
  on public.branding
  for select
  using (true); -- We might want to filter this later, but branding is often public

-- 5. RLS for Audit Logs (Only Admins)
create policy "Admins can view audit logs"
  on public.audit_logs
  for select
  using (
    organization_id = get_my_org_id()
    and has_permission('audit.view')
  );

-- 6. RLS for Feature Flags
create policy "Users can see enabled features for their org"
  on public.organization_features
  for select
  using (organization_id = get_my_org_id());
