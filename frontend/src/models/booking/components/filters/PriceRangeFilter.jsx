import { useEffect, useMemo, useState } from 'react';
import './filters.css';

function getPercentage(value, min, max) {
  if (max <= min) return 0;
  return ((value - min) / (max - min)) * 100;
}

export default function PriceRangeFilter({
  bounds,
  priceMin,
  priceMax,
  onChangeMin,
  onChangeMax
}) {
  const { min, max } = bounds;
  const effectiveMin = priceMin ?? min;
  const effectiveMax = priceMax ?? max;
  const from = getPercentage(effectiveMin, min, max);
  const to = getPercentage(effectiveMax, min, max);
  const disabled = min >= max;
  const [draftMin, setDraftMin] = useState(String(effectiveMin));
  const [draftMax, setDraftMax] = useState(String(effectiveMax));

  useEffect(() => {
    setDraftMin(String(effectiveMin));
  }, [effectiveMin]);

  useEffect(() => {
    setDraftMax(String(effectiveMax));
  }, [effectiveMax]);

  const rangeStyle = useMemo(() => ({
    '--from': `${from}%`,
    '--to': `${to}%`
  }), [from, to]);

  function commit(bound) {
    const rawValue = bound === 'min' ? draftMin : draftMax;
    const onChange = bound === 'min' ? onChangeMin : onChangeMax;
    if (rawValue === '') {
      if (bound === 'min') setDraftMin(String(min));
      else setDraftMax(String(max));
      onChange(null);
      return;
    }

    const value = Number(rawValue);
    if (!Number.isFinite(value)) return;

    if (bound === 'min') {
      const boundedValue = Math.min(max, Math.max(min, value));
      const nextValue = Math.min(boundedValue, effectiveMax);
      onChange(nextValue === min ? null : nextValue);
      return;
    }

    const boundedValue = Math.min(max, Math.max(min, value));
    const nextValue = Math.max(boundedValue, effectiveMin);
    onChange(nextValue === max ? null : nextValue);
  }

  function changeRange(bound, rawValue) {
    const value = Number(rawValue);
    if (bound === 'min') {
      const nextValue = Math.min(value, effectiveMax);
      onChangeMin(nextValue === min ? null : nextValue);
      return;
    }

    const nextValue = Math.max(value, effectiveMin);
    onChangeMax(nextValue === max ? null : nextValue);
  }

  return (
    <div className="bqf-price-range">
      <div className="bqf-range" style={rangeStyle}>
        <div className="bqf-rail" aria-hidden="true" />
        <input
          className="bqf-input bqf-min"
          type="range"
          min={min}
          max={max}
          value={effectiveMin}
          disabled={disabled}
          onChange={(event) => changeRange('min', event.target.value)}
          style={{ zIndex: from > 50 ? 3 : 1 }}
          aria-label="Precio mínimo"
        />
        <input
          className="bqf-input bqf-max"
          type="range"
          min={min}
          max={max}
          value={effectiveMax}
          disabled={disabled}
          onChange={(event) => changeRange('max', event.target.value)}
          aria-label="Precio máximo"
        />
        <span className="bqf-thumb bqf-thumb-min" aria-hidden="true" />
        <span className="bqf-thumb bqf-thumb-max" aria-hidden="true" />
      </div>

      <div className="bqf-price-values">
        <label className="bqf-price-field">
          <span className="bqf-field-label">Mín.</span>
          <input
            type="number"
            inputMode="numeric"
            min={min}
            max={effectiveMax}
            step="1"
            value={draftMin}
            disabled={disabled}
            onChange={(event) => setDraftMin(event.target.value)}
            onBlur={() => commit('min')}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
            }}
            aria-label="Precio mínimo"
          />
          <span className="bqf-currency" aria-hidden="true">€</span>
        </label>

        <span className="bqf-price-separator" aria-hidden="true">a</span>

        <label className="bqf-price-field">
          <span className="bqf-field-label">Máx.</span>
          <input
            type="number"
            inputMode="numeric"
            min={effectiveMin}
            max={max}
            step="1"
            value={draftMax}
            disabled={disabled}
            onChange={(event) => setDraftMax(event.target.value)}
            onBlur={() => commit('max')}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
            }}
            aria-label="Precio máximo"
          />
          <span className="bqf-currency" aria-hidden="true">€</span>
        </label>
      </div>
    </div>
  );
}
