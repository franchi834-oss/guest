# Guest

Puente entre tatuadores y estudios: guest spots, residencias, reservas, seminarios, insumos y exposiciones.

- Plan y etapas: [docs/plan.md](docs/plan.md)
- Decisiones tomadas: [docs/decisiones.md](docs/decisiones.md)
- Cómo trabajar en el código: [CLAUDE.md](CLAUDE.md)

## Correr en local

```bash
pnpm install
cp .env.example .env.local   # completar con los valores de `pnpm exec supabase status`
pnpm db:start && pnpm db:reset
pnpm dev
```
