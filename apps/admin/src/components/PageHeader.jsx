import React from "react";
import "./PageHeader.css";

/**
 * Cabecera de página del panel.
 * Mantiene el mismo estilo de título en todas las vistas.
 */
export default function PageHeader({ title, subtitle, children }) {
  return (
    <header className="ph">
      <div className="ph__texto">
        <h1 className="ph__titulo">{title}</h1>
        {subtitle && <p className="ph__subtitulo">{subtitle}</p>}
      </div>
      {children && <div className="ph__acciones">{children}</div>}
    </header>
  );
}
