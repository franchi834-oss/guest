-- Membresía combinada con descuento (decisión del 2026-12-10):
-- USD 12 en lugar de 14 (5 + 9) y USD 18 en lugar de 21 (8 + 13).
update public.planes set precio_usd = 12 where codigo = 'tatuador_estudio';
update public.planes set precio_usd = 18 where codigo = 'tatuador_estudio_ventas';
