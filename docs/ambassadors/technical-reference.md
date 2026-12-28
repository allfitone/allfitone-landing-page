# Ambassador Landing System — referencia técnica

Complemento técnico de la [guía para el equipo](README.md). Para crear un embajador no hace falta leerlo.

## Estado actual

| Perfil | URL | Estado |
|---|---|---|
| William Vergel | `/es/ambassadors/william`, `/en/ambassadors/william` | `published`. `/ambassadors/william` redirige con 308 a la versión en español. |
| Marco Santiago Alfonso | `/es/ambassadors/marco`, `/en/ambassadors/marco` | `published` |
| Kevin Velásquez | `/es/ambassadors/kevin`, `/en/ambassadors/kevin` | `published` |

Publicado no significa indexable. Todas las páginas de embajador son `noindex, nofollow`, quedan fuera del sitemap y no se enlazan desde el home. No existe un índice `/ambassadors`.

En diciembre de 2026 las páginas pasaron al diseño del home y, a petición del dueño, quedaron en una sola pantalla: sin fotos, planes, precios, biografía, método, datos destacados ni cierre con email. La versión con biografía y método en el diseño nuevo está en el historial de Git, en el commit `feat(ambassadors): give the pages the homepage's look`.

## Arquitectura

```text
src/app/[lang]/ambassadors/[slug]/page.tsx   ruta única: lookup por slug, metadata y 404
src/components/ambassadors/                  plantilla compartida
  ambassador-landing.tsx                     composición: barra, hero y footer
  ambassador-hero.tsx                        nombre, frase de presentación y botón de Instagram
src/components/landing-frame.tsx,            piezas compartidas con el home
  hero-lights.tsx, site-footer.tsx
src/lib/ambassadors/
  schema.ts                                  contrato de datos y validador (lo usan la app y los scripts)
  registry.ts                                carga y valida los perfiles; decide la visibilidad
  release.ts                                 regla de publicación que aplica next.config.ts
src/data/ambassadors/<slug>.json             un perfil por embajador
src/data/ambassadors/index.ts                índice generado; no se edita a mano
scripts/ambassadors/                         ambassador:new, ambassador:check y utilidades
docs/ambassadors/                            guía, ficha, plantilla, ejemplo y esta referencia
tests/e2e/ambassador.spec.ts                 e2e parametrizado sobre cada perfil publicado
tests/e2e/ambassador-model.spec.ts           contrato, estados, publicación y documentos de ejemplo
```

1. **Validación en el build.** `registry.ts` importa cada JSON listado en `index.ts` y lo valida con `schema.ts`. Un perfil inválido, o en `review`/`published` con campos pendientes, rompe todas las páginas de embajador en `next dev` y también el build.
2. **Rutas generadas.** `generateStaticParams()` genera solo los slugs visibles, y `dynamicParams = false` convierte cualquier otro en 404.
3. **Plantilla.** Los componentes reciben el perfil y el idioma. No hay reglas de CSS por persona: el tamaño del nombre sale de su línea más larga (`--title-letters`).

## Contrato de datos

El contrato completo está en `src/lib/ambassadors/schema.ts`. Un campo desconocido es un error.

| Campo | Notas |
|---|---|
| `slug` | Minúsculas, números y guiones simples, sin acentos. Coincide con el nombre del archivo y forma la URL. |
| `status` | `draft`, `review` o `published`. |
| `identity.givenName`, `identity.familyName` | Una línea cada uno. No se traducen. |
| `instagram` | El usuario, sin arroba. Es la única acción de la página. |
| `content.es`, `content.en` | `metaTitle`, `metaDescription`, `role` y `lead`. |

**Pendientes.** Un texto de `content` vacío (`""`) es *pendiente*. Solo `draft` lo acepta.

**Codificación.** UTF-8 **sin BOM**: `JSON.parse` rechaza el BOM.

## Publicación segura

| Estado | `next dev` | `next build` (todo despliegue) | Pendientes permitidos |
|---|---|---|---|
| `draft` | Visible | **Falla** | Sí |
| `review` | Visible | **Falla** | No |
| `published` | Visible | Se genera la página, `noindex, nofollow` | No |

Todo lo que está en `public/` se sirve por URL una vez desplegado, y ninguna página de embajador muestra fotos. Por eso `next.config.ts` aplica `src/lib/ambassadors/release.ts` en cada build de producción, que también **falla** si queda algún archivo bajo `public/ambassadors/`.

`next typegen`, que ejecuta `npm run typecheck`, se excluye de la regla porque solo genera tipos. `npm run ambassador:check` reporta los bloqueos como advertencias, o como errores con `--release`.

**Indexación:** requiere una decisión de producto y SEO, además de `hreflang` con `languageAlternates()`, entradas en `src/app/sitemap.ts` y quitar el `noindex`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run ambassador:new -- <intake.json> [--dry-run]` | Crea un perfil `draft` desde un intake. |
| `npm run ambassador:check` | Valida perfiles e índice, y advierte de lo que bloquearía el build. Lo ejecuta CI. |
| `npm run ambassador:check -- --write` | Además regenera `src/data/ambassadors/index.ts`. |
| `npm run ambassador:check -- --release` | Convierte en error lo que bloquearía el build. |

Los scripts corren con el soporte de TypeScript de Node 24 y no agregan dependencias.

## Decisiones

- **JSON por perfil.** Son datos editables sin conocer el código y se validan con el mismo `schema.ts` en el build y en los scripts.
- **Publicación segura en el build.** Los borradores solo existen en `next dev`. No hay variable de entorno para saltarse la regla.
- **Apellidos con tilde o Ñ.** El interlineado comprimido del nombre ocultaba el acento detrás del nombre de pila. Si el apellido tiene una marca diacrítica, `ambassador-hero.tsx` separa las líneas con `page-hero-title-accented`.
- **El logo de Instagram se dibuja en `ambassador-hero.tsx`.** El Design System no tiene logos de marca.
