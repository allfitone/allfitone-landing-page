# Ficha de embajador — Allfit One

**Uso:** el equipo la completa con aprobación del embajador. Es el insumo para llenar [`intake.template.json`](intake.template.json) y **no se publica**.

- Lo que no se sepa se marca como **pendiente** y en el JSON queda vacío. Nunca se inventa.
- La ficha diligenciada se guarda en `ambassador-intake/<slug>/`, que Git ignora, junto a `intake.json`. Ver el [paso 2 de la guía](README.md#2-dónde-guardar-la-información).
- [`intake.example.json`](intake.example.json) muestra un intake completo con datos ficticios.

Entre corchetes va el campo del JSON que corresponde a cada respuesta.

## A. Identidad y permisos

- Nombre [`identity.givenName`]:
- Apellido [`identity.familyName`]:
- Slug propuesto, sin acentos ni espacios [`slug`]:
- Persona que valida los datos y fecha de aprobación:
- ¿Autorizó el uso de su nombre y de los textos en la web de Allfit One? (sí / no / pendiente):

## B. Presentación

Escribe cada respuesta en español y en inglés.

- «Embajador de Allfit One» o «Embajadora de Allfit One» [`content.*.role`]:
- Frase de presentación, 1 a 2 oraciones: qué hace y con quién trabaja [`content.*.lead`]:
- Título y descripción al compartir el enlace [`content.*.metaTitle`, `content.*.metaDescription`]:
- Afirmaciones que **no** deben incluirse:

## C. Instagram

- Nombre de usuario, sin arroba [`instagram`]:

## D. Versión en inglés y revisión

- Quién tradujo o revisó el contenido en inglés:
- Fecha de aprobación ES:
- Fecha de aprobación EN:
- Cambios o advertencias del embajador:
- Información faltante (impide pasar a `review`):

## E. Checklist antes de publicar

- [ ] Nombre y slug confirmados.
- [ ] Afirmaciones profesionales verificadas con el embajador.
- [ ] Textos en español e inglés revisados y sin campos pendientes.
- [ ] El botón abre su perfil de Instagram.
- [ ] Página revisada a 320 px, tablet y escritorio; `npm run ambassador:check`, lint, typecheck, build y e2e en verde.
- [ ] Publicación aprobada explícitamente; el perfil sigue `noindex`.
