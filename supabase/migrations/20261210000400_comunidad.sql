-- =====================================================================
-- Guest · Mensajes, likes (modo Descubrir), favoritos, bloqueos, reportes
-- y verificación de identidad
-- =====================================================================

-- ---------------------------------------------------------------------
-- Bloqueos
-- ---------------------------------------------------------------------
create table public.bloqueos (
  bloqueador_id uuid not null references public.perfiles(id) on delete cascade,
  bloqueado_id uuid not null references public.perfiles(id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (bloqueador_id, bloqueado_id),
  check (bloqueador_id <> bloqueado_id)
);

create or replace function public.hay_bloqueo(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.bloqueos
    where (bloqueador_id = a and bloqueado_id = b) or (bloqueador_id = b and bloqueado_id = a)
  );
$$;

-- ---------------------------------------------------------------------
-- Conversaciones y mensajes
-- ---------------------------------------------------------------------
create table public.conversaciones (
  id uuid primary key default gen_random_uuid(),
  creado_en timestamptz not null default now(),
  ultimo_mensaje_en timestamptz not null default now()
);

create table public.participantes (
  conversacion_id uuid not null references public.conversaciones(id) on delete cascade,
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  leido_hasta timestamptz,
  primary key (conversacion_id, perfil_id)
);
create index on public.participantes (perfil_id);

create table public.mensajes (
  id uuid primary key default gen_random_uuid(),
  conversacion_id uuid not null references public.conversaciones(id) on delete cascade,
  autor_id uuid not null references public.perfiles(id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 4000),
  creado_en timestamptz not null default now()
);
create index on public.mensajes (conversacion_id, creado_en);

create or replace function public.participa(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.participantes where conversacion_id = c and perfil_id = auth.uid());
$$;

-- Abre (o reutiliza) una conversación de a dos, respetando bloqueos y
-- la opción "solo recibe mensajes de perfiles verificados".
create or replace function public.abrir_conversacion(otro uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  yo uuid := auth.uid();
  c uuid;
begin
  if yo is null then raise exception 'Tenés que iniciar sesión'; end if;
  if otro = yo then raise exception 'No podés escribirte a vos mismo'; end if;
  if public.hay_bloqueo(yo, otro) then raise exception 'No podés escribir a este perfil'; end if;
  if (select solo_verificados from public.perfiles where id = otro)
     and (select verificado_en from public.perfiles where id = yo) is null then
    raise exception 'Este perfil solo recibe mensajes de perfiles verificados';
  end if;

  select a.conversacion_id into c
  from public.participantes a
  join public.participantes b on b.conversacion_id = a.conversacion_id and b.perfil_id = otro
  where a.perfil_id = yo
    and (select count(*) from public.participantes x where x.conversacion_id = a.conversacion_id) = 2
  limit 1;

  if c is null then
    insert into public.conversaciones default values returning id into c;
    insert into public.participantes (conversacion_id, perfil_id) values (c, yo), (c, otro);
  end if;
  return c;
end $$;

create or replace function public.al_enviar_mensaje() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    select 1 from public.participantes p
    where p.conversacion_id = new.conversacion_id and p.perfil_id <> new.autor_id
      and public.hay_bloqueo(new.autor_id, p.perfil_id)
  ) then
    raise exception 'No podés escribir a este perfil';
  end if;
  update public.conversaciones set ultimo_mensaje_en = new.creado_en where id = new.conversacion_id;
  return new;
end $$;
create trigger antes_de_mensaje before insert on public.mensajes
  for each row execute function public.al_enviar_mensaje();

-- ---------------------------------------------------------------------
-- Likes del modo Descubrir (cliente → tatuador)
-- ---------------------------------------------------------------------
create table public.likes (
  de_id uuid not null references public.perfiles(id) on delete cascade,
  a_id uuid not null references public.perfiles(id) on delete cascade,
  idea text not null default '' check (char_length(idea) <= 300),
  estado text not null default 'enviado' check (estado in ('enviado', 'aceptado', 'descartado')),
  creado_en timestamptz not null default now(),
  primary key (de_id, a_id),
  check (de_id <> a_id)
);
create index on public.likes (a_id, estado);

-- El tatuador acepta el like: se abre el chat con su saludo de bienvenida.
create or replace function public.aceptar_like(de uuid, saludo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  update public.likes set estado = 'aceptado'
    where de_id = de and a_id = auth.uid() and estado = 'enviado';
  if not found then raise exception 'Like inexistente'; end if;
  c := public.abrir_conversacion(de);
  insert into public.mensajes (conversacion_id, autor_id, texto) values (c, auth.uid(), saludo);
  return c;
end $$;

-- ---------------------------------------------------------------------
-- Favoritos
-- ---------------------------------------------------------------------
create table public.favoritos (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  favorito_perfil_id uuid references public.perfiles(id) on delete cascade,
  favorito_estudio_id uuid references public.estudios(id) on delete cascade,
  lista text not null default 'Mi lista' check (char_length(lista) <= 60),
  creado_en timestamptz not null default now(),
  check ((favorito_perfil_id is null) <> (favorito_estudio_id is null))
);
create unique index on public.favoritos (perfil_id, favorito_perfil_id) where favorito_perfil_id is not null;
create unique index on public.favoritos (perfil_id, favorito_estudio_id) where favorito_estudio_id is not null;

-- ---------------------------------------------------------------------
-- Reportes (los revisa un admin)
-- ---------------------------------------------------------------------
create table public.reportes (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references public.perfiles(id) on delete cascade,
  perfil_id uuid references public.perfiles(id) on delete cascade,
  estudio_id uuid references public.estudios(id) on delete cascade,
  motivo text not null check (motivo in
    ('perfil_falso', 'acoso', 'pago_fuera', 'contenido_inapropiado', 'otro')),
  detalle text not null default '' check (char_length(detalle) <= 2000),
  estado text not null default 'abierto' check (estado in ('abierto', 'en_revision', 'resuelto', 'descartado')),
  creado_en timestamptz not null default now(),
  check ((perfil_id is null) <> (estudio_id is null))
);

-- ---------------------------------------------------------------------
-- Verificación de identidad (selfie + documento, vía proveedor externo)
-- ---------------------------------------------------------------------
create table public.verificaciones (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfiles(id) on delete cascade,
  proveedor text not null,
  referencia text,
  estado text not null default 'iniciada' check (estado in ('iniciada', 'en_revision', 'aprobada', 'rechazada')),
  creado_en timestamptz not null default now(),
  resuelta_en timestamptz
);
create index on public.verificaciones (perfil_id);

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.bloqueos enable row level security;
alter table public.conversaciones enable row level security;
alter table public.participantes enable row level security;
alter table public.mensajes enable row level security;
alter table public.likes enable row level security;
alter table public.favoritos enable row level security;
alter table public.reportes enable row level security;
alter table public.verificaciones enable row level security;

create policy "mis bloqueos" on public.bloqueos for select using (bloqueador_id = auth.uid());
create policy "bloquear" on public.bloqueos for insert with check (bloqueador_id = auth.uid());
create policy "desbloquear" on public.bloqueos for delete using (bloqueador_id = auth.uid());

create policy "mis conversaciones" on public.conversaciones for select using (public.participa(id));
revoke insert, update, delete on public.conversaciones from anon, authenticated;

create policy "participantes de mis conversaciones" on public.participantes for select
  using (public.participa(conversacion_id));
create policy "marcar leído" on public.participantes for update
  using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());
revoke insert, delete on public.participantes from anon, authenticated;
revoke update on public.participantes from anon, authenticated;
grant update (leido_hasta) on public.participantes to authenticated;

create policy "leer mensajes" on public.mensajes for select using (public.participa(conversacion_id));
create policy "enviar mensajes" on public.mensajes for insert
  with check (autor_id = auth.uid() and public.participa(conversacion_id));
revoke update, delete on public.mensajes from anon, authenticated;

create policy "ver mis likes" on public.likes for select using (de_id = auth.uid() or a_id = auth.uid());
create policy "dar like" on public.likes for insert
  with check (de_id = auth.uid() and estado = 'enviado' and not public.hay_bloqueo(de_id, a_id));
create policy "descartar like recibido" on public.likes for update
  using (a_id = auth.uid()) with check (a_id = auth.uid() and estado = 'descartado');
revoke update on public.likes from anon, authenticated;
grant update (estado) on public.likes to authenticated;

create policy "mis favoritos" on public.favoritos for all
  using (perfil_id = auth.uid()) with check (perfil_id = auth.uid());

create policy "mis reportes" on public.reportes for select using (autor_id = auth.uid() or public.es_admin());
create policy "reportar" on public.reportes for insert with check (autor_id = auth.uid() and estado = 'abierto');
revoke update, delete on public.reportes from anon, authenticated;

create policy "mis verificaciones" on public.verificaciones for select
  using (perfil_id = auth.uid() or public.es_admin());
revoke insert, update, delete on public.verificaciones from anon, authenticated;

revoke execute on function public.abrir_conversacion(uuid) from anon, public;
grant execute on function public.abrir_conversacion(uuid) to authenticated;
revoke execute on function public.aceptar_like(uuid, text) from anon, public;
grant execute on function public.aceptar_like(uuid, text) to authenticated;
