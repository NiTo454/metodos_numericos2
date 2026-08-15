import React, { useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';

export default function DesmosWidget({ initialExpression = "y = x^3 - 2x - 5" }) {
  const [expression, setExpression] = useState(initialExpression);
  const [iframeKey, setIframeKey] = useState(0);

  const encodedExpr = encodeURIComponent(expression);
  const desmosUrl = `https://www.desmos.com/calculator?embed`;

  return (
    <div className="desmos-widget-container">
      <div className="desmos-header">
        <div>
          <h4 className="widget-title">Calculadora Gráfica Interactiva (Desmos / GeoGebra Sandbox)</h4>
          <p className="widget-subtitle">
            Visualiza funciones, raíces y tangentes libremente para verificar tus soluciones.
          </p>
        </div>
        <a 
          href="https://www.desmos.com/calculator" 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-link"
        >
          <span>Abrir en Desmos</span>
          <ExternalLink size={14} />
        </a>
      </div>

      <div className="desmos-iframe-wrapper">
        <iframe
          key={iframeKey}
          src={desmosUrl}
          title="Desmos Graphing Calculator"
          className="desmos-iframe"
          loading="lazy"
        />
      </div>
    </div>
  );
}
