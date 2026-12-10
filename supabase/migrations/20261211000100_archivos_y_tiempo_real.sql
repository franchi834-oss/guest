-- =====================================================================
-- Guest · Etapa 1: archivos (Supabase Storage), chat en tiempo real y ajustes
-- =====================================================================

-- ---------------------------------------------------------------------
-- Buckets
-- Rutas:
--   avatares/{perfil_id}/archivo
--   galeria/{perfil_id}/archivo
--   galeria/estudios/{estudio_id}/archivo
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatares', 'avatares', true, 2 * 1024 * 1024,
   array['image/jpeg', 'image/png', 'image/webp']),
  ('galeria', 'galeria', true, 8 * 1024 * 1024,
   array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do nothing;

-- ¿Puede el usuario actual escribir en esta ruta?
create or replace function public.puede_escribir_archivo(bucket text, ruta text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare
  partes text[] := string_to_array(ruta, '/');
begin
  if auth.uid() is null or array_length(partes, 1) < 2 then
    return false;
  end if;
  if partes[1] = auth.uid()::text then
    return true;
  end if;
  if bucket = 'galeria' and partes[1] = 'estudios' and array_length(partes, 1) >= 3 then
    begin
      return public.gestiona_estudio(partes[2]::uuid);
    exception when invalid_text_representation then
      return false;
    end;
  end if;
  return false;
end $$;

create policy "archivos públicos de Guest" on storage.objects for select
  using (bucket_id in ('avatares', 'galeria'));
create policy "subir mis archivos" on storage.objects for insert to authenticated
  with check (bucket_id in ('avatares', 'galeria') and public.puede_escribir_archivo(bucket_id, name));
create policy "reemplazar mis archivos" on storage.objects for update to authenticated
  using (bucket_id in ('avatares', 'galeria') and public.puede_escribir_archivo(bucket_id, name))
  with check (bucket_id in ('avatares', 'galeria') and public.puede_escribir_archivo(bucket_id, name));
create policy "borrar mis archivos" on storage.objects for delete to authenticated
  using (bucket_id in ('avatares', 'galeria') and public.puede_escribir_archivo(bucket_id, name));

-- La ruta del medio tiene que ser propia (evita apuntar a archivos ajenos).
alter table public.medios add constraint medios_ruta_propia check (
  (perfil_id is not null and ruta like perfil_id::text || '/%')
  or (estudio_id is not null and ruta like 'estudios/' || estudio_id::text || '/%')
);

-- ---------------------------------------------------------------------
-- Chat en tiempo real (Realtime respeta las reglas de acceso de mensajes)
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table public.mensajes;

-- Bandeja de entrada: mis conversaciones con el otro participante, el último
-- mensaje y si hay algo sin leer. Una sola consulta para la lista.
create or replace function public.mi_bandeja()
returns table (
  conversacion_id uuid,
  otro_id uuid,
  otro_nombre text,
  otro_avatar text,
  ultimo_texto text,
  ultimo_en timestamptz,
  ultimo_es_mio boolean,
  sin_leer boolean
)
language sql stable security definer set search_path = '' as $$
  select
    c.id,
    o.perfil_id,
    p.nombre,
    p.avatar_path,
    m.texto,
    c.ultimo_mensaje_en,
    m.autor_id = auth.uid(),
    m.autor_id is not null and m.autor_id <> auth.uid()
      and (yo.leido_hasta is null or yo.leido_hasta < m.creado_en)
  from public.participantes yo
  join public.conversaciones c on c.id = yo.conversacion_id
  join public.participantes o on o.conversacion_id = c.id and o.perfil_id <> yo.perfil_id
  join public.perfiles p on p.id = o.perfil_id
  left join lateral (
    select texto, autor_id, creado_en from public.mensajes
    where conversacion_id = c.id order by creado_en desc limit 1
  ) m on true
  where yo.perfil_id = auth.uid()
    and not public.hay_bloqueo(yo.perfil_id, o.perfil_id)
  order by c.ultimo_mensaje_en desc;
$$;
revoke execute on function public.mi_bandeja() from anon, public;
grant execute on function public.mi_bandeja() to authenticated;

-- ---------------------------------------------------------------------
-- Ajustes
-- ---------------------------------------------------------------------

-- Un estudio por cuenta (como en el prototipo).
create unique index un_estudio_por_dueno on public.estudios (dueno_id);

-- Promedio de reseñas por estudio y por tatuador (para los listados).
create or replace view public.puntajes_estudios with (security_invoker = true) as
  select estudio_id,
         count(*)::int as cantidad,
         round(avg((select avg(v::numeric) from jsonb_each_text(puntajes) as x(k, v))), 1) as promedio
  from public.resenas where estudio_id is not null group by estudio_id;

create or replace view public.puntajes_tatuadores with (security_invoker = true) as
  select tatuador_id,
         count(*)::int as cantidad,
         round(avg((select avg(v::numeric) from jsonb_each_text(puntajes) as x(k, v))), 1) as promedio
  from public.resenas where tatuador_id is not null group by tatuador_id;
