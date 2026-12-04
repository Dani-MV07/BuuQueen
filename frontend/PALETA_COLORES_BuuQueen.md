# Paleta de colores de BuuQueen (modo claro y modo oscuro)

Documento de referencia único para todo el frontend (`frontend/src/styles.css`, componentes React y SweetAlert2).
Todos los contrastes están calculados con la fórmula WCAG 2.1 (sección 6).

---

## 1. Diagnóstico del estado actual

Revisado el zip: frontend en React + Vite, un único `styles.css` de ~8.100 líneas, tema controlado por `ThemeContext.jsx` (`document.documentElement.dataset.theme = 'light' | 'dark'`).

Problemas que esta paleta resuelve:

| # | Hallazgo | Dónde |
|---|----------|-------|
| 1 | **Cuatro paletas superpuestas** que se pisan entre sí: azul corporativo `#003b95` (línea ~89), azul marino oscuro `#0c1420 / #151f2d` (~5052), grises `#181B20 / #22262E` con `#3B82F6` (~5619) y la última, `#5468FF + #FFC300` con `#121417` (~6086). El resultado visible depende del orden de la cascada. | `styles.css` |
| 2 | **Colores sueltos sin variable**: `#fff` ×54, `#17243b` ×28, `#feba02` ×19, `#eef4fb` ×14, `#1d1d1d` ×14, además de ~147 `rgb()/rgba()` y 36 gradientes. | `styles.css` |
| 3 | **~395 selectores `html[data-theme="dark"] …`** que parchean uno a uno los colores fijos del modo claro. Cada componente nuevo se ve mal en oscuro hasta que alguien añade su parche. | `styles.css` (desde ~5052) |
| 4 | **Dos amarillos** (`#feba02` y `#ffc300`) y **tres azules/índigos** (`#003b95`, `#3b82f6`, `#5468ff`) conviviendo. | `styles.css` |
| 5 | **SweetAlert2 sin tema oscuro**: `confirmButtonColor` fijo en `#003b95` (7 archivos `*List.jsx`) y `#b94732` (`utils/SweetAlert.js`). | JS |
| 6 | `<meta name="theme-color" content="#003b95">` fijo en `index.html` (la barra del navegador móvil no sigue el tema). | `index.html` |
| 7 | El tema por defecto es siempre `light`; no se detecta `prefers-color-scheme`. | `ThemeContext.jsx` |
| 8 | `--teal` y `--teal-dark` se llaman «teal» pero son azul/índigo. Nombre engañoso. | `styles.css` |

Qué se conserva: la identidad actual de la última capa del CSS (**índigo como acción + amarillo como marca**, grises neutros, fuentes Manrope / DM Serif Display / Caveat). Solo se unifica, se ajusta para accesibilidad y se completa el sistema semántico.

---

## 2. Principios

1. **Un único acento de interfaz**: índigo (`primary`). Todo lo que sea clicable, seleccionado o enfocado usa este color.
2. **El amarillo es color de marca, no de interfaz**: logo, estrellas/valoraciones y como mucho **un** CTA destacado por pantalla. Nunca como texto sobre fondo claro (no pasa contraste).
3. **Grises neutros puros** en ambos temas (sin mezclar grises cálidos y fríos).
4. **Fondos oscuros del sistema de diseño del proyecto**: `#181818`, `#1F1F1F`, `#272727`, `#313131` (los mismos que define `.agents/skills/redesign/SKILL.md`). No usar `#0a0a0a`, `#121212` ni azul marino.
5. **Superficies planas**: sin gradientes de fondo. La jerarquía se consigue con el escalón de superficie (bg → surface → surface-2 → hover), no con degradados. Única excepción: el brillo animado del skeleton.
6. **Cero hex en componentes**: los componentes solo usan variables. Así, el modo oscuro se obtiene redefiniendo variables, no parcheando selectores.
7. **El color nunca es el único portador de significado** (estados: icono o texto además del color).

---

## 3. Tokens

### 3.1 Superficies y bordes

| Token | Rol | Claro | Oscuro |
|-------|-----|-------|--------|
| `--color-bg` | Fondo de la página | `#F7F7F7` | `#181818` |
| `--color-surface` | Tarjetas, paneles, header, modales | `#FFFFFF` | `#1F1F1F` |
| `--color-surface-2` | Inputs, cabeceras de tabla, bloques anidados, dropdowns | `#F0F0F0` | `#272727` |
| `--color-surface-hover` | Hover/pressed de filas, items de menú, botones secundarios | `#EBEBEB` | `#313131` |
| `--color-border` | Separadores y bordes decorativos | `#E2E2E2` | `#313131` |
| `--color-border-strong` | Borde de inputs y controles (≥ 3:1) | `#8C8C8C` | `#707070` |
| `--color-overlay` | Fondo tras modales y drawers | `rgba(0,0,0,0.50)` | `rgba(0,0,0,0.65)` |

### 3.2 Texto

| Token | Rol | Claro | Oscuro |
|-------|-----|-------|--------|
| `--color-text` | Títulos y cuerpo | `#1A1A1A` | `#F2F2F2` |
| `--color-text-secondary` | Subtítulos, etiquetas de formulario | `#4D4D4D` | `#BDBDBD` |
| `--color-text-muted` | Ayudas, metadatos, fechas | `#6B6B6B` | `#A3A3A3` |
| `--color-placeholder` | Placeholder de inputs | `#757575` | `#9A9A9A` |
| `--color-icon-muted` | Iconos secundarios | `#8C8C8C` | `#8A8A8A` |

### 3.3 Acento de interfaz (índigo)

| Token | Rol | Claro | Oscuro |
|-------|-----|-------|--------|
| `--color-primary` | Botón principal, enlaces, tab/nav activo | `#3F4FE0` | `#8E9CFF` |
| `--color-primary-hover` | Hover/pressed | `#3342C4` | `#A5B0FF` |
| `--color-on-primary` | Texto/icono sobre `primary` | `#FFFFFF` | `#0E1233` |
| `--color-primary-soft` | Fondo de elemento seleccionado, chips, rango del calendario | `#ECEEFF` | `#262B4D` |
| `--color-focus` | Anillo de foco (2 px + 2 px de offset) | `#3F4FE0` | `#8E9CFF` |

> En modo oscuro el primario es **más claro** que el fondo y el texto sobre él es oscuro. Es intencionado: un botón índigo medio con texto blanco no pasa contraste sobre `#1F1F1F`.
> El actual `#5468FF` con texto blanco da solo ~4,4:1 (no cumple AA para texto normal); por eso en claro baja a `#3F4FE0` (6,2:1).

### 3.4 Marca (amarillo)

| Token | Rol | Claro | Oscuro |
|-------|-----|-------|--------|
| `--color-brand` | Logo, estrellas, CTA destacado | `#FFC300` | `#FFC300` |
| `--color-brand-hover` | Hover del CTA de marca | `#E6AF00` | `#FFD43D` |
| `--color-on-brand` | Texto sobre `brand` (siempre oscuro) | `#1A1A1A` | `#1A1A1A` |
| `--color-brand-soft` | Fondo de avisos/etiquetas de marca | `#FFF3C4` | `#3A2E0A` |
| `--color-brand-ink` | Texto de marca sobre fondo claro/soft | `#6B4A00` | `#FFC300` |

Sustituye **todos** los `#feba02`, `#ffc300`, `#e5ae00` por estos tokens.

### 3.5 Estados semánticos

Cada estado tiene tres piezas: `text` (texto/icono), `bg` (fondo suave) y, solo en claro, `solid` (relleno con texto blanco).

| Estado | Token | Claro | Oscuro |
|--------|-------|-------|--------|
| Éxito | `--color-success` | `#167A4A` | `#4ADE80` |
| | `--color-success-bg` | `#E6F5EC` | `#12301F` |
| Aviso | `--color-warning` | `#8A5A00` | `#FBBF24` |
| | `--color-warning-bg` | `#FFF4D6` | `#3A2E0A` |
| Error / destructivo | `--color-danger` | `#C42B2B` | `#FF7A7A` |
| | `--color-danger-bg` | `#FDEAEA` | `#3D1717` |
| Información | `--color-info` | `#1F5FBF` | `#7DB2FF` |
| | `--color-info-bg` | `#E8F0FD` | `#14233F` |

Reglas:
- **Badges de estado** (`.status-badge`, alertas, errores de formulario): fondo `*-bg`, texto `*`, borde `1px` del mismo `*` al 30 % de opacidad, y un icono o etiqueta de texto.
- **Botón destructivo**: en claro, relleno `--color-danger` con texto `#FFFFFF`; en oscuro, estilo contorneado (fondo `--color-danger-bg`, texto y borde `--color-danger`).
- El rojo antiguo `#c62828` y `#b94732 / #b94a36` pasan a `--color-danger`.

### 3.6 Otros

| Token | Claro | Oscuro |
|-------|-------|--------|
| `--color-skeleton-base` | `#EBEBEB` | `#272727` |
| `--color-skeleton-shine` | `#F5F5F5` | `#313131` |
| `--color-range` (calendario) | `rgba(63,79,224,0.12)` | `rgba(142,156,255,0.20)` |
| `--shadow-sm` | `0 4px 16px rgba(26,26,26,0.06)` | `0 4px 16px rgba(0,0,0,0.35)` |
| `--shadow-md` | `0 12px 32px rgba(26,26,26,0.10)` | `0 12px 32px rgba(0,0,0,0.45)` |

---

## 4. Bloque CSS listo para pegar

Va **una sola vez**, al principio de `styles.css`, y sustituye a todos los bloques `:root { … }` y `html[data-theme="dark"] { … }` de variables existentes (líneas ~89, ~3179, ~5052, ~5619, ~6086).

```css
:root,
html[data-theme="light"] {
  color-scheme: light;

  /* Superficies y bordes */
  --color-bg: #F7F7F7;
  --color-surface: #FFFFFF;
  --color-surface-2: #F0F0F0;
  --color-surface-hover: #EBEBEB;
  --color-border: #E2E2E2;
  --color-border-strong: #8C8C8C;
  --color-overlay: rgba(0, 0, 0, 0.50);

  /* Texto */
  --color-text: #1A1A1A;
  --color-text-secondary: #4D4D4D;
  --color-text-muted: #6B6B6B;
  --color-placeholder: #757575;
  --color-icon-muted: #8C8C8C;

  /* Acento de interfaz */
  --color-primary: #3F4FE0;
  --color-primary-hover: #3342C4;
  --color-on-primary: #FFFFFF;
  --color-primary-soft: #ECEEFF;
  --color-focus: #3F4FE0;

  /* Marca */
  --color-brand: #FFC300;
  --color-brand-hover: #E6AF00;
  --color-on-brand: #1A1A1A;
  --color-brand-soft: #FFF3C4;
  --color-brand-ink: #6B4A00;

  /* Estados */
  --color-success: #167A4A;
  --color-success-bg: #E6F5EC;
  --color-warning: #8A5A00;
  --color-warning-bg: #FFF4D6;
  --color-danger: #C42B2B;
  --color-danger-bg: #FDEAEA;
  --color-info: #1F5FBF;
  --color-info-bg: #E8F0FD;

  /* Otros */
  --color-skeleton-base: #EBEBEB;
  --color-skeleton-shine: #F5F5F5;
  --color-range: rgba(63, 79, 224, 0.12);
  --shadow-sm: 0 4px 16px rgba(26, 26, 26, 0.06);
  --shadow-md: 0 12px 32px rgba(26, 26, 26, 0.10);
}

html[data-theme="dark"] {
  color-scheme: dark;

  --color-bg: #181818;
  --color-surface: #1F1F1F;
  --color-surface-2: #272727;
  --color-surface-hover: #313131;
  --color-border: #313131;
  --color-border-strong: #707070;
  --color-overlay: rgba(0, 0, 0, 0.65);

  --color-text: #F2F2F2;
  --color-text-secondary: #BDBDBD;
  --color-text-muted: #A3A3A3;
  --color-placeholder: #9A9A9A;
  --color-icon-muted: #8A8A8A;

  --color-primary: #8E9CFF;
  --color-primary-hover: #A5B0FF;
  --color-on-primary: #0E1233;
  --color-primary-soft: #262B4D;
  --color-focus: #8E9CFF;

  --color-brand: #FFC300;
  --color-brand-hover: #FFD43D;
  --color-on-brand: #1A1A1A;
  --color-brand-soft: #3A2E0A;
  --color-brand-ink: #FFC300;

  --color-success: #4ADE80;
  --color-success-bg: #12301F;
  --color-warning: #FBBF24;
  --color-warning-bg: #3A2E0A;
  --color-danger: #FF7A7A;
  --color-danger-bg: #3D1717;
  --color-info: #7DB2FF;
  --color-info-bg: #14233F;

  --color-skeleton-base: #272727;
  --color-skeleton-shine: #313131;
  --color-range: rgba(142, 156, 255, 0.20);
  --shadow-sm: 0 4px 16px rgba(0, 0, 0, 0.35);
  --shadow-md: 0 12px 32px rgba(0, 0, 0, 0.45);
}

/* Alias de compatibilidad: permiten migrar sin reescribir 8.000 líneas de golpe.
   Se eliminan cuando ya no quede ningún uso (ver sección 7). */
:root,
html[data-theme="dark"] {
  --ink: var(--color-text);
  --muted: var(--color-text-muted);
  --placeholder: var(--color-placeholder);
  --icon-muted: var(--color-icon-muted);
  --teal: var(--color-primary);            /* nombre engañoso: es el índigo */
  --teal-dark: var(--color-primary-hover);
  --brand: var(--color-brand);
  --paper: var(--color-surface);
  --line: var(--color-border);
  --border-soft: var(--color-border);
  --border-subtle: var(--color-border);
  --sand: var(--color-surface-2);
  --surface-soft: var(--color-surface-2);
  --surface-blue: var(--color-surface-2);
  --bg-subtle: var(--color-surface-2);
  --bg-muted: var(--color-surface-2);
  --surface-interactive: var(--color-surface-2);
  --surface-blue-strong: var(--color-surface-hover);
  --bg-base: var(--color-bg);
  --danger: var(--color-danger);
}

html, body {
  background: var(--color-bg);
  color: var(--color-text);
}

::selection {
  background: var(--color-primary);
  color: var(--color-on-primary);
}

:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
```

---

## 5. Uso por zona de la aplicación

| Zona | Fondo | Texto | Borde / detalle | Acento |
|------|-------|-------|-----------------|--------|
| **Página** (`body`, `.booking-shell`, `.admin-application`) | `bg` | `text` | — | — |
| **Header y nav** (`.booking-header`, `.booking-nav`) | `surface` | `text` / `text-secondary` | `border` inferior | Enlace activo: fondo `primary-soft`, texto `primary` |
| **Sidebar admin** (`.sidebar*`) | `surface` | `text-secondary`; activo `text` | `border` derecho | Item activo: fondo `primary-soft`, texto `primary`; hover `surface-hover` |
| **Tarjetas** (`.booking-product-card`, `.booking-catalog-card`, `.dashboard-card`) | `surface` | `text`; metadatos `text-muted` | `border` 1 px + `shadow-sm` solo si flotan | Precio y enlaces `primary` |
| **Hero / Home** | `bg` (plano) | `text` | — | CTA principal `primary`; CTA de marca `brand` (máx. 1 por pantalla) |
| **Formularios** (`.form-panel`, inputs, selects, textarea) | Input `surface-2` | Valor `text`, etiqueta `text-secondary`, placeholder `placeholder` | `border-strong`; hover mismo borde; foco `focus` | Error: borde `danger` + mensaje `danger` bajo el campo |
| **Botón primario** | `primary` | `on-primary` | — | Hover `primary-hover` |
| **Botón secundario** | transparente | `primary` | `border-strong` | Hover fondo `surface-hover` |
| **Botón de marca** (CTA destacado) | `brand` | `on-brand` | — | Hover `brand-hover` |
| **Botón destructivo** | `danger` (claro) / `danger-bg` (oscuro) | `#FFFFFF` (claro) / `danger` (oscuro) | borde `danger` en oscuro | — |
| **Botón deshabilitado** | `surface-2` | `text-muted` | `border` | — |
| **Tablas** (`.accommodations-table`, `.table-scroll`) | Contenedor `surface`; cabecera `surface-2` | `text`; cabecera `text-secondary` | Filas separadas por `border`; hover de fila `surface-hover` | Fila seleccionada `primary-soft` |
| **Badges de estado** (`.status-badge`) | `success-bg` / `warning-bg` / `danger-bg` / `info-bg` | color de estado correspondiente | borde 1 px del estado al 30 % | Con icono o texto |
| **Alertas** (`.alert.success/.error`, `.error-state`) | `*-bg` | `text` (cuerpo) y `*` (icono/título) | borde izquierdo prohibido: usar borde completo del estado | — |
| **Calendario / date picker** | `surface` | `text`; días deshabilitados `text-muted` | — | Rango `range`; extremos `primary` + `on-primary`; hoy: borde `primary` |
| **Mapa Leaflet** (`AccommodationMap`) | Contenedor `surface` con `border` | Popups: fondo `surface`, texto `text` | Controles de zoom: `surface` + `border` | Marcador activo `primary`. En oscuro, aplicar `filter: brightness(.82) contrast(1.05) saturate(.85)` a `.leaflet-tile-pane` |
| **Asistente IA** (`AccommodationAssistant`) | Panel `surface`; burbuja del usuario `primary` + `on-primary`; burbuja del asistente `surface-2` + `text` | — | `border` | — |
| **Modales y SweetAlert2** | `surface` | `text` | overlay `--color-overlay` | Confirmar `primary`; destructivo `danger`; cancelar secundario |
| **Skeletons** | `skeleton-base` con brillo `skeleton-shine` | — | — | — |
| **Footer** (`.booking-site-footer`) | `surface` | `text-muted`; enlaces `text-secondary` → hover `primary` | `border` superior | — |
| **Login** (`.login-panel`) | Página `bg`; panel `surface` | `text` | `border` + `shadow-md` | Botón `primary` |
| **Perfil: selector de tema** (`.theme-preference-card`) | `surface` | `text` | Opción activa: `primary-soft` + borde `primary` | — |

Prohibido en cualquier zona:
- Texto amarillo sobre fondo claro.
- Texto blanco puro (`#FFF`) sobre `bg`/`surface` oscuros: usar `--color-text`.
- Bordes de una sola cara como decoración de tarjetas o alertas.
- Más de un color de acento por vista (índigo = interfaz; amarillo = marca puntual).

---

## 6. Contrastes verificados (WCAG 2.1)

Mínimos: texto normal ≥ 4,5:1 · texto grande y componentes de UI ≥ 3:1.

**Modo claro**

| Par | Ratio |
|-----|-------|
| `text` `#1A1A1A` sobre `surface` `#FFFFFF` | 17,4 |
| `text` sobre `bg` `#F7F7F7` | 16,3 |
| `text-secondary` `#4D4D4D` sobre `surface` / `bg` | 8,5 / 7,9 |
| `text-muted` `#6B6B6B` sobre `surface` / `bg` / `#EFEFEF` | 5,3 / 5,0 / 4,6 |
| `placeholder` `#757575` sobre `surface` | 4,6 |
| `primary` `#3F4FE0` sobre `surface` / `bg` | 6,2 / 5,8 |
| `on-primary` `#FFFFFF` sobre `primary` / `primary-hover` | 6,2 / 7,7 |
| `primary` sobre `primary-soft` `#ECEEFF` | 5,4 |
| `on-brand` `#1A1A1A` sobre `brand` `#FFC300` | 10,8 |
| `brand-ink` `#6B4A00` sobre `brand-soft` `#FFF3C4` | 7,2 |
| `success` sobre `success-bg` | 4,8 |
| `warning` `#8A5A00` sobre `warning-bg` | 5,4 |
| `danger` sobre `surface` / `danger-bg` | 5,6 / 4,9 |
| `#FFFFFF` sobre `danger` | 5,6 |
| `info` sobre `info-bg` | 5,3 |
| `border-strong` `#8C8C8C` sobre `surface` (UI) | 3,4 |

**Modo oscuro**

| Par | Ratio |
|-----|-------|
| `text` `#F2F2F2` sobre `bg` / `surface` / `surface-2` / `surface-hover` | 15,9 / 14,7 / 13,3 / 11,6 |
| `text-secondary` `#BDBDBD` sobre `surface` / `surface-2` | 8,8 / 8,0 |
| `text-muted` `#A3A3A3` sobre `surface-hover` `#313131` | 5,2 |
| `placeholder` `#9A9A9A` sobre `surface-hover` | 4,6 |
| `primary` `#8E9CFF` sobre `surface` / `surface-2` / `surface-hover` | 6,6 / 5,9 / 5,2 |
| `on-primary` `#0E1233` sobre `primary` / `primary-hover` | 7,2 / 8,9 |
| `primary` sobre `primary-soft` `#262B4D` | 5,4 |
| `brand` `#FFC300` sobre `bg` | 11,0 |
| `success` sobre `success-bg` | 8,2 |
| `warning` sobre `warning-bg` | 8,0 |
| `danger` sobre `surface` / `danger-bg` | 6,5 / 6,2 |
| `info` sobre `info-bg` | 7,2 |
| `border-strong` `#707070` sobre `bg` (UI) | 3,6 |
| `focus` `#8E9CFF` sobre `bg` | 7,1 |

---

## 7. Cómo aplicarla sin romper nada

**Fase 1 · Base.** Insertar el bloque de la sección 4 al principio de `styles.css` y **borrar** los demás bloques de variables de color (`:root` y `html[data-theme="dark"]` de las líneas ~89, ~3179, ~5052, ~5619, ~6086). Dejar intactas las variables de fuente y radio (`--font-*`, `--radius-*`). Gracias a los alias, la app sigue funcionando.

**Fase 2 · Colores sueltos.** Reemplazar cada hex/rgb de `styles.css` por su token. Equivalencias rápidas:

| Hex actual | Token |
|------------|-------|
| `#fff`, `#ffffff`, `#fafafa`, `#f8fafc`, `#f9fbfe`, `#f7faff`, `#f8fbff` (fondos) | `--color-surface` |
| `#f5f5f5`, `#f5f6f7`, `#f3f4f6`, `#edf1f6`, `#eef4fb`, `#eaf0f8`, `#dce7f4` (fondos) | `--color-surface-2` (o `--color-bg` si es el fondo de página) |
| `#e7e7e7`, `#e5e7e8`, `#e3e8f0`, `#dde5ef`, `#d1d5db` (bordes) | `--color-border` |
| `#1a1a1a`, `#1d1d1d`, `#17243b`, `#212529`, `#333`, `#2c3035` (texto) | `--color-text` |
| `#344054`, `#505a69`, `#595959` (texto) | `--color-text-secondary` |
| `#667085`, `#6c7275` (texto) | `--color-text-muted` |
| `#003b95`, `#002f78`, `#174f91`, `#3978c9`, `#3b82f6`, `#2563eb`, `#5468ff`, `#4152cc` | `--color-primary` / `--color-primary-hover` |
| `#feba02`, `#ffc300`, `#e5ae00`, `#f59e0b` (marca) | `--color-brand` / `--color-brand-hover` |
| `#c62828`, `#b94a36`, `#b94732`, `#ef4444` | `--color-danger` |
| `#10b981` | `--color-success` |
| `#fff8e5` | `--color-brand-soft` |
| `rgba(...)` de sombras | `--shadow-sm` / `--shadow-md` |
| `rgba(...)` de overlays | `--color-overlay` |

Los 36 `linear-gradient` / `radial-gradient` de fondo se sustituyen por un token plano (`surface`, `surface-2` o `bg`). Se mantiene solo el degradado animado del skeleton, construido con `--color-skeleton-base` y `--color-skeleton-shine`.

**Fase 3 · Limpiar el modo oscuro.** Cuando una regla `html[data-theme="dark"] .x { … }` solo cambia colores que ya salen de variables, **se elimina**. Solo se conservan reglas oscuras que cambien algo que no sea color (por ejemplo el filtro de los tiles de Leaflet).

**Fase 4 · JavaScript y HTML.**
- `confirmButtonColor: '#003b95'` y `'#b94732'` (7 archivos `*List.jsx` + `utils/SweetAlert.js`): eliminar la propiedad y estilar los botones de SweetAlert2 desde CSS con `.swal2-popup`, `.swal2-confirm`, `.swal2-cancel`, `.swal2-title`, `.swal2-html-container` y `.swal2-select` usando los tokens (fondo `surface`, texto `text`, confirmar `primary`/`on-primary`; en acciones destructivas, `customClass` con clase `danger`).
- `index.html`: cambiar `theme-color` a `#F7F7F7` y añadir una segunda etiqueta con `media="(prefers-color-scheme: dark)"` y `#181818`. En `ThemeContext.jsx`, al cambiar el tema, actualizar también esa meta.
- `ThemeContext.jsx`: cuando no haya preferencia guardada, inicializar con `window.matchMedia('(prefers-color-scheme: dark)')` en lugar de `'light'` fijo.

**Fase 5 · Eliminar los alias** (`--ink`, `--teal`, `--paper`, …) sustituyendo sus usos por los `--color-*` y borrando el bloque de compatibilidad. Renombrar `--teal` a `--color-primary` en todo el CSS.

---

## 8. Checklist de aceptación

- [ ] Solo existe **un** bloque de definición de colores para claro y **uno** para oscuro.
- [ ] `grep -E "#[0-9a-fA-F]{3,8}\b|rgba?\(" frontend/src` solo devuelve resultados dentro de ese bloque de tokens (y el filtro de Leaflet).
- [ ] No quedan `linear-gradient` ni `radial-gradient` de fondo (salvo el shimmer del skeleton).
- [ ] Todas las pantallas se revisan en **ambos** temas: Home, Shop, Details (con calendario, mapa y asistente IA), Login, Mi perfil, y el listado, alta y edición de alojamientos, categorías, ubicaciones, anfitriones, roles, usuarios, perfiles y variantes.
- [ ] Estados comprobados en ambos temas: hover, foco con teclado (anillo visible), deshabilitado, error de formulario, alerta de éxito/error, skeleton, estado vacío.
- [ ] Modales de SweetAlert2 legibles en ambos temas.
- [ ] Cambiar de tema en caliente (desde Mi perfil) no deja ningún elemento con el color del otro tema.
- [ ] `npm run build` termina sin errores.
