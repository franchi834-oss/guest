-- =====================================================================
-- Guest · Datos de catálogo necesarios en producción
-- =====================================================================

insert into public.paises (codigo, nombre) values
  ('AR', 'Argentina'), ('BR', 'Brasil'), ('CL', 'Chile'), ('CO', 'Colombia'),
  ('ES', 'España'), ('US', 'Estados Unidos'), ('MX', 'México'), ('PE', 'Perú'),
  ('UY', 'Uruguay'), ('PY', 'Paraguay'), ('BO', 'Bolivia'), ('EC', 'Ecuador'),
  ('IT', 'Italia'), ('DE', 'Alemania'), ('GB', 'Reino Unido'), ('FR', 'Francia');

insert into public.ciudades (nombre, provincia, pais, ubicacion) values
  ('Buenos Aires', 'CABA', 'AR', 'SRID=4326;POINT(-58.3816 -34.6037)'),
  ('La Plata', 'Buenos Aires', 'AR', 'SRID=4326;POINT(-57.9545 -34.9214)'),
  ('Mar del Plata', 'Buenos Aires', 'AR', 'SRID=4326;POINT(-57.5575 -38.0055)'),
  ('Córdoba', 'Córdoba', 'AR', 'SRID=4326;POINT(-64.1888 -31.4201)'),
  ('Rosario', 'Santa Fe', 'AR', 'SRID=4326;POINT(-60.6393 -32.9442)'),
  ('Mendoza', 'Mendoza', 'AR', 'SRID=4326;POINT(-68.8458 -32.8895)'),
  ('San Miguel de Tucumán', 'Tucumán', 'AR', 'SRID=4326;POINT(-65.2226 -26.8083)'),
  ('Salta', 'Salta', 'AR', 'SRID=4326;POINT(-65.4117 -24.7821)'),
  ('Neuquén', 'Neuquén', 'AR', 'SRID=4326;POINT(-68.0591 -38.9516)'),
  ('San Carlos de Bariloche', 'Río Negro', 'AR', 'SRID=4326;POINT(-71.3103 -41.1335)'),
  ('Montevideo', null, 'UY', 'SRID=4326;POINT(-56.1645 -34.9011)'),
  ('Santiago', null, 'CL', 'SRID=4326;POINT(-70.6693 -33.4489)'),
  ('Ciudad de México', null, 'MX', 'SRID=4326;POINT(-99.1332 19.4326)'),
  ('Bogotá', null, 'CO', 'SRID=4326;POINT(-74.0721 4.7110)'),
  ('Madrid', null, 'ES', 'SRID=4326;POINT(-3.7038 40.4168)');

insert into public.estilos (slug, nombre, orden) values
  ('realismo', 'Realismo', 1), ('tradicional', 'Tradicional', 2), ('blackwork', 'Blackwork', 3),
  ('fine-line', 'Fine line', 4), ('neotradicional', 'Neotradicional', 5),
  ('acuarela', 'Acuarela', 6), ('japones', 'Japonés', 7);

insert into public.planes (codigo, rol, nombre, precio_usd, permite_vender) values
  ('tatuador', 'tatuador', 'Tatuador', 5, false),
  ('tatuador_ventas', 'tatuador', 'Tatuador con ventas', 8, true),
  ('estudio', 'estudio', 'Estudio', 9, false),
  ('estudio_ventas', 'estudio', 'Estudio con ventas', 13, true),
  ('aprendiz', 'aprendiz', 'Aprendiz', 5, false),
  -- Tatuador con estudio: suma de los dos planes (5 + 9 y 8 + 13).
  ('tatuador_estudio', 'tatuador_estudio', 'Tatuador y estudio', 14, false),
  ('tatuador_estudio_ventas', 'tatuador_estudio', 'Tatuador y estudio con ventas', 21, true);

-- Comisiones definidas en el prototipo: cursos 2 %, puestos de expo 5 %.
-- El resto en 0 % por decisión del 2026-12-10 (ver docs/decisiones.md).
insert into public.comisiones (tipo, pct) values
  ('membresia', 0), ('seña', 0), ('curso', 2), ('puesto_expo', 5),
  ('pedido', 0), ('propina', 0), ('impulso', 0);

insert into public.marcas (nombre) values
  ('Emalla'), ('Solid Ink'), ('Cheyenne'), ('Starbrite'), ('Dynamic');
