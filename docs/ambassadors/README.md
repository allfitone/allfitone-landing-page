# Landings de embajadores — guía para el equipo

Esta guía explica cómo crear la página de un nuevo embajador de Allfit One **sin programar**. Cada página se arma automáticamente a partir de un archivo de datos con su nombre, sus textos y su Instagram.

La página es una sola pantalla: el nombre, «Embajador de Allfit One», una frase de presentación y el botón de Instagram, entre la barra y el footer del sitio. **No lleva fotos, planes, precios ni biografía:** los quitó el dueño en diciembre de 2026, y volver a ponerlos es decisión suya.

El resultado son dos páginas, una en español y otra en inglés:

```text
https://www.allfit.one/es/ambassadors/<slug>
https://www.allfit.one/en/ambassadors/<slug>
```

Por ejemplo, la de William es `/es/ambassadors/william`.

> Los comandos de esta guía son para **PowerShell en Windows**. Al final hay [equivalentes para Bash](#equivalentes-para-bash-macos-o-linux).

## Antes de empezar

**Necesitas:**
- el proyecto descargado;
- Node.js 24;
- un editor de texto. Se recomienda **Visual Studio Code**, que marca los errores de formato del JSON.

**Una sola vez,** abre PowerShell en la carpeta del proyecto e instala las dependencias:

```powershell
Set-Location "C:\ruta\a\allfitone-landing-page"
npm ci
```

Todos los comandos de esta guía se ejecutan **desde esa carpeta**.

**Palabras que verás:**

| Palabra | Significado |
|---|---|
| **slug** | La parte final de la dirección web, por ejemplo `andrea-ejemplo`. Solo minúsculas, números y guiones; sin tildes, ñ ni espacios. |
| **intake** | El archivo `intake.json` con la información del embajador. Se usa una sola vez para crear su perfil. |
| **perfil** | El archivo final del embajador, `src\data\ambassadors\<slug>.json`. Lo crea el generador y es el que se edita después. |
| **draft** (borrador) | Estado inicial. La página solo se ve en tu computador; nunca se publica. |
| **review** (revisión) | Contenido completo, esperando aprobación. Tampoco se publica. |
| **published** (publicado) | Aprobado. La página se puede desplegar, aunque Google no la indexa. |

## 1. Qué pedirle al embajador

Usa la **[ficha del embajador](intake-form.md)** como formulario:

- **Nombre y apellido** tal como quiere presentarse.
- **Una frase de presentación:** qué hace y con quién trabaja.
- **Su usuario de Instagram.**
- **Autorización escrita** para usar su nombre y sus textos en la web de Allfit One.
- **Versión en inglés:** quién la traduce o revisa.

**Nunca inventes datos.** Lo que el embajador no haya confirmado se deja pendiente, no se rellena.

## 2. Dónde guardar la información

Todo lo del embajador va en una carpeta con su slug dentro de `ambassador-intake\`. Git la ignora, así que nada de lo que guardes ahí se sube al repositorio.

```powershell
New-Item -ItemType Directory -Force ambassador-intake\andrea-ejemplo
Copy-Item docs\ambassadors\intake.template.json ambassador-intake\andrea-ejemplo\intake.json
code ambassador-intake\andrea-ejemplo\intake.json
```

[`docs/ambassadors/intake.example.json`](intake.example.json) es un intake completo de una embajadora ficticia. Ábrelo al lado para ver cómo se escribe cada campo.

**Al guardar:**
- El formato debe ser **UTF-8 sin BOM**. Visual Studio Code lo hace por defecto: en la barra inferior debe decir `UTF-8`, no `UTF-8 with BOM`.
- No guardes el archivo con `Set-Content` ni `Out-File` de PowerShell 5.1: agregan el BOM.
- Respeta las comillas `"` y las comas entre campos.

## 3. Qué campos completar

| Campo | Qué escribir | ¿Puede quedar pendiente? |
|---|---|---|
| `slug` | La dirección de la página: `andrea-ejemplo` | **No** |
| `identity.givenName` | Nombre, en la primera línea: `Andrea` | **No** |
| `identity.familyName` | Apellido, en la segunda línea: `Ejemplo` | **No** |
| `instagram` | El usuario solo, sin arroba ni dirección: `andrea.ejemplo` | **No** |

**Textos,** una vez en `content.es` y otra en `content.en`. Pueden quedar en `""` mientras el perfil sea borrador:

| Campo | Dónde aparece | Ejemplo |
|---|---|---|
| `metaTitle` | Pestaña del navegador y al compartir; separa sus partes con « \| », nunca «-» ni «·» | Andrea Ejemplo \| Embajadora de Allfit One |
| `metaDescription` | Descripción al compartir el enlace | Conoce a Andrea Ejemplo… |
| `role` | Debajo del nombre. Es igual para todos: «Embajador de Allfit One» o «Embajadora de Allfit One» | Embajadora de Allfit One |
| `lead` | Frase de presentación | Entrenadora de running y fuerza. Trabaja con… |

El botón dice solo «Instagram»; el usuario no se muestra en la página.

## 4. Ejecutar el generador

Primero **valida** el archivo sin crear nada, y después **crea el borrador**:

```powershell
npm run ambassador:new -- ambassador-intake\andrea-ejemplo\intake.json --dry-run
npm run ambassador:new -- ambassador-intake\andrea-ejemplo\intake.json
```

Crea el perfil `src\data\ambassadors\andrea-ejemplo.json` en estado `draft` y lo registra en el sitio. Si hay **cualquier** error, no escribe nada.

| Sección de la respuesta | Significado |
|---|---|
| `Warnings` | Avisos que no bloquean. |
| `Pending` | Textos vacíos. Se aceptan en borrador, pero hay que completarlos antes de pasar a revisión. |
| `Errors (nothing was written)` | Algo impide crear el perfil. Corrígelo y vuelve a ejecutar. |

## 5. Ver la página

```powershell
npm run dev
```

Abre la dirección que muestra la terminal (normalmente `http://localhost:3000`) con la ruta del embajador, por ejemplo `/es/ambassadors/andrea-ejemplo`. Los borradores **solo** se ven así, en tu computador.

En el navegador pulsa `F12` y luego el icono de dispositivo. Prueba 320 px, 390 px, 768 px y 1440 px, y comprueba que el nombre se lea completo y que el botón abra el Instagram correcto.

**Los ajustes se hacen en el perfil, no en el intake.** Guarda el archivo y la página se actualiza sola. Antes de pedir la revisión, valida:

```powershell
npm run ambassador:check
```

**Es normal que `npm run build` falle** mientras exista un perfil en borrador o revisión, con el mensaje `Ambassador profiles are not ready to ship`. Es la protección que impide publicar algo no aprobado.

## 6. Publicar

Completa lo pendiente, cambia el perfil a `"status": "review"` y consigue las aprobaciones de la [ficha](intake-form.md#e-checklist-antes-de-publicar). Después, una persona de desarrollo:

1. Cambia en el perfil `"status": "published"`.
2. Ejecuta:

   ```powershell
   npm run ambassador:check -- --release
   npm run build
   npm run test:e2e
   ```

   Las pruebas incluyen al nuevo embajador automáticamente.
3. Guarda en Git **solo** los archivos del embajador y abre el pull request:

   ```powershell
   git add -- src/data/ambassadors/andrea-ejemplo.json src/data/ambassadors/index.ts
   git diff --cached --name-only
   ```

Publicado no significa que aparezca en Google: las páginas de embajadores no se indexan ni se enlazan desde el home.

## Editar o retirar un embajador

**Editar:** cambia `src\data\ambassadors\<slug>.json` y revisa el resultado con `npm run dev`.

**Retirar:** borra el perfil y actualiza el registro. Cambiar el estado a `draft` no basta: el build fallaría hasta que se borre.

```powershell
Remove-Item src\data\ambassadors\andrea-ejemplo.json
npm run ambassador:check -- --write
```

## Problemas frecuentes

| Situación | Solución |
|---|---|
| El generador dice «not valid JSON» | Revisa comas y comillas cerca de la línea indicada, y que el archivo se haya guardado como `UTF-8` sin BOM. |
| `slug: src/data/ambassadors/<slug>.json already exists` | Ese embajador ya existe: edita su perfil en lugar de crearlo otra vez. |
| `instagram: expected the user name alone` | Escribe solo el usuario, sin arroba ni `https://`. |
| `unknown field` | El archivo trae un campo que la página ya no usa, como `photos` o `plans`. Bórralo. |
| La página nueva responde 404 | Espera unos segundos y recarga; si sigue, reinicia `npm run dev`. Comprueba que el slug de la dirección coincida con el del perfil. |
| Todas las páginas de embajadores muestran un error en `npm run dev` | Un perfil en `review` o `published` tiene campos vacíos o un error. Ejecuta `npm run ambassador:check` para ver cuál. |

## Equivalentes para Bash (macOS o Linux)

```bash
mkdir -p ambassador-intake/andrea-ejemplo
cp docs/ambassadors/intake.template.json ambassador-intake/andrea-ejemplo/intake.json
# retirar un embajador
rm src/data/ambassadors/andrea-ejemplo.json
npm run ambassador:check -- --write
```

Los comandos `npm` son iguales en ambos sistemas.

## Archivos de esta carpeta

| Archivo | Para qué sirve |
|---|---|
| [`README.md`](README.md) | Esta guía. |
| [`intake-form.md`](intake-form.md) | Ficha para recopilar la información con el embajador. |
| [`intake.template.json`](intake.template.json) | Plantilla vacía que se copia para cada embajador. |
| [`intake.example.json`](intake.example.json) | Ejemplo completo y válido, con datos ficticios. |
| [`technical-reference.md`](technical-reference.md) | Referencia técnica: arquitectura, contrato de datos y reglas de publicación. |
