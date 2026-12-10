import { useState } from 'react';

export default function FilterSection({
  title,
  value = '',
  defaultOpen = false,
  className = '',
  children
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <details
      className={`bqf-section${className ? ` ${className}` : ''}`}
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
    >
      <summary>
        <span className="bqf-section-title">{title}</span>
        {value && <small className="bqf-section-value">{value}</small>}
      </summary>
      <div className="bqf-section-content">{children}</div>
    </details>
  );
}
