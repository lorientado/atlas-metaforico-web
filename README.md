# Atlas Metafórico Web

Aplicación Next.js App Router preparada para GitHub + Vercel, con Supabase como backend de autenticación e persistencia.

## O que hai implementado

- Rutas de produto:
  - `/`
  - `/login`
  - `/atlas`
  - `/aula?class=slug`
  - `/docente/aula?class=slug`
  - `/retos?id=4&class=slug`
- Roles `teacher` e `student`
- Creación de aulas
- Entrada por código
- Selección de equipo
- Persistencia de progreso
- Puntuación de equipos con axuste docente
- Migración do Atlas orixinal a un compoñente cliente reutilizable

## Arranque local

1. Instala dependencias:

```bash
npm install
```

2. Crea `.env.local` a partir de `.env.example` se queres sobrescribir o proxecto público por defecto:

```bash
cp .env.example .env.local
```

3. Enche:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

O repo xa inclúe `.env.production` co proxecto público usado por GitHub Pages. Esas dúas variables son credenciais públicas de cliente e non requiren GitHub Secrets.

4. Aplica a migración SQL en Supabase:

- `supabase/migrations/202604130001_atlas_schema.sql`

5. Arranca:

```bash
npm run dev
```

## Despregue

- Repositorio: GitHub
- Hosting: GitHub Pages ou Vercel
- Base de datos/Auth: Supabase

## GitHub Pages

- O proxecto está configurado como `output: "export"` para poder publicar HTML estático.
- As vistas que antes eran rutas dinámicas pasaron a query params porque GitHub Pages non resolve slugs dinámicos de usuario.
- Inclúese workflow en `.github/workflows/deploy-pages.yml`.
- O workflow calcula automaticamente o `basePath` correcto para repo de proxecto ou repo `usuario.github.io`.
- O build de Pages le as variables públicas desde `.env.production`, así que non depende de `NEXT_PUBLIC_SUPABASE_URL` nin `NEXT_PUBLIC_SUPABASE_ANON_KEY` en GitHub Secrets.

## Notas técnicas

- O feedback de IA foi retirado do MVP.
- O Atlas curricular segue versionado no repo; non hai CMS nin edición de contido desde a app.
- O ficheiro legado foi encapsulado en `src/features/atlas/legacy/atlas-core.tsx` para manter paridade funcional mentres a capa web, auth e persistencia se reconstruía arredor del.
