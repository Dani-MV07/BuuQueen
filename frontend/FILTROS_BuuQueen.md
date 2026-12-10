# Filtros de alojamientos · BuuQueen

Documento de diseño para `Shop.jsx`, válido en modo claro y oscuro.

## 1. Qué pasa ahora

He renderizado una réplica estática del panel con tu `styles.css` (sin backend).

| Problema | Causa |
|---|---|
| El tramo seleccionado del slider no se ve en claro y casi no se ve en oscuro | `.booking-price-rail span` acaba con `background: var(--color-bg) !important` |
| El slider no muestra el foco al usar teclado | Los `input[type=range]` tienen `opacity: 0` y el cuadrado visible no reacciona al foco |
| Cambiar un estilo no surte efecto | Hay varias capas de reglas de filtros que se pisan, muchas con `!important` |
| Los campos de precio tienen una caja sombreada dentro de otra | Estilos de input heredados |
| El precio mínimo y máximo del slider pueden salir de alojamientos no publicados | `priceBounds`, `categories`, `countries` y `cities` no filtran por disponibilidad; `hosts` sí |
| Si ambos tiradores llegan al máximo, el mínimo queda debajo y se bloquean | El input máximo siempre está encima |

## 2. Estructura

Columna lateral de 288 px en escritorio, con los resultados a la derecha. Sustituye a la rejilla horizontal actual.

```text
┌ Filtros (2)            Limpiar ┐   12 alojamientos      [Tarjetas|Lista]
│ [🔍 Destino o alojamiento    ] │   [Valencia ×] [75 € a 200 € ×]
│ ────────────────────────────── │
│ Precio por noche             ⌃ │   ┌──────┐ ┌──────┐ ┌──────┐
│ ○━━━━━━━━●───────●───────────  │   │      │ │      │ │      │
│ [Mín. 75 €]      [Máx. 200 €]  │   └──────┘ └──────┘ └──────┘
│ ────────────────────────────── │
│ Categoría            Todas   ⌃ │
│ Ubicación         Valencia   ⌄ │
│ Anfitrión            Todos   ⌄ │
└────────────────────────────────┘
```

- **Orden:** búsqueda, precio, categoría, ubicación y anfitrión.
- **Ordenar por** pasa a la barra de resultados, porque ordena y no filtra.
- **Secciones:** separadas por una línea, sin tarjetas dentro de la tarjeta. Precio y categoría abiertas.
- **Contador:** precio cuenta como 1, país y ciudad como 1, y el orden no cuenta.
- **Chips:** uno por filtro activo, cada uno se puede quitar.
- **Sin resultados:** se mantiene la barra y se ofrece «Limpiar filtros».

| Ancho | Comportamiento |
|---|---|
| 1024 px o más | Lateral fijo (`position: sticky`) con scroll propio si no cabe |
| Menos de 1024 px | Botón «Filtros (n)» que despliega el panel sobre los resultados |

### Componentes

```text
booking/components/filters/
  FilterPanel.jsx        cabecera, búsqueda y secciones
  FilterSection.jsx      <details> con título y valor actual
  PriceRangeFilter.jsx   slider doble y campos numéricos
  ActiveFilterChips.jsx
  filters.css            todo el estilo, con prefijo bqf-
```

El prefijo nuevo `bqf-` evita pelearse con las reglas antiguas.

## 3. Estilo

Usa solo las variables que ya tienes, así los dos temas salen sin reglas aparte.

| Elemento | Variable |
|---|---|
| Panel | `--color-surface`, borde `--color-border` |
| Campos | `--color-surface-2`, borde `--color-border-strong` |
| Texto y ayudas | `--color-text`, `--color-text-muted` |
| Riel del slider | `--color-border` |
| Tramo activo y borde de tiradores | `--color-primary` |
| Chips | fondo `--color-primary-soft`, texto `--color-text` |
| Foco | `--color-focus`, 2 px |

Radios de 8 px en campos y 12 px en el panel. Espaciado de 4, 8, 12, 16 y 24 px. Texto de 14 px, título de 18 px, pesos máximos de 700. Sin degradados.

## 4. Slider de precio

### Comportamiento

- El mínimo nunca supera al máximo.
- Un tirador en su extremo guarda `null`, para que no cuente como filtro ni ensucie la URL.
- Los campos numéricos se aplican con Enter o al salir.
- Si solo hay un precio posible (`min === max`), el slider se desactiva.
- Si el mínimo pasa de la mitad, su input sube por encima del máximo.

### Marcado

Dentro de `.bqf-range`, en este orden: riel, input mínimo, input máximo, tirador mínimo y tirador máximo. `--from` y `--to` son porcentajes (de 0 % a 100 %) que se pasan por `style`.

```jsx
<div className="bqf-range" style={{ '--from': `${from}%`, '--to': `${to}%` }}>
  <div className="bqf-rail" aria-hidden="true" />
  <input className="bqf-input bqf-min" type="range" aria-label="Precio mínimo" /* min, max, value, onChange, style={{ zIndex: from > 50 ? 3 : 1 }} */ />
  <input className="bqf-input bqf-max" type="range" aria-label="Precio máximo" /* min, max, value, onChange */ />
  <span className="bqf-thumb bqf-thumb-min" aria-hidden="true" />
  <span className="bqf-thumb bqf-thumb-max" aria-hidden="true" />
</div>
```

### CSS

```css
.bqf-range { position: relative; height: 32px; margin: 8px 12px; isolation: isolate; }
.bqf-rail {
  position: absolute; inset: 14px 0 auto; height: 4px; border-radius: 4px;
  background: linear-gradient(to right,
    var(--color-border) var(--from), var(--color-primary) var(--from),
    var(--color-primary) var(--to), var(--color-border) var(--to));
}
.bqf-range .bqf-input {
  -webkit-appearance: none; appearance: none; position: absolute; z-index: 2;
  top: 0; left: -12px; width: calc(100% + 24px); height: 32px; margin: 0; padding: 0;
  border: 0; background: transparent; box-shadow: none; opacity: 0; pointer-events: none;
}
.bqf-range .bqf-input::-webkit-slider-thumb {
  -webkit-appearance: none; width: 24px; height: 32px; pointer-events: auto; cursor: grab;
}
.bqf-range .bqf-input::-moz-range-thumb {
  width: 24px; height: 32px; border: 0; pointer-events: auto; cursor: grab;
}
.bqf-thumb {
  position: absolute; z-index: 4; top: 6px; width: 20px; height: 20px; box-sizing: border-box;
  border: 2px solid var(--color-primary); border-radius: 50%; background: var(--color-surface);
  box-shadow: var(--shadow-sm); transform: translateX(-50%); pointer-events: none;
}
.bqf-thumb-min { left: var(--from); }
.bqf-thumb-max { left: var(--to); }
.bqf-min:focus-visible ~ .bqf-thumb-min,
.bqf-max:focus-visible ~ .bqf-thumb-max { outline: 2px solid var(--color-focus); outline-offset: 2px; }
```

El `linear-gradient` tiene cortes secos: se ve como un color plano y solo dibuja el tramo activo.

## 5. Cómo comprobarlo

- [ ] El tramo activo se distingue en claro y en oscuro.
- [ ] Los dos tiradores se mueven con ratón, dedo y teclado.
- [ ] Los dos juntos en cada extremo se pueden volver a separar.
- [ ] La URL conserva los filtros al recargar y al ir atrás.
- [ ] A 375 px no hay scroll horizontal.
- [ ] `npm run build` termina sin errores.
