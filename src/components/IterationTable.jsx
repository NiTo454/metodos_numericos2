import React, { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';

export default function IterationTable({ headers, rows, title = "Tabla de Iteraciones" }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCSV = () => {
    if (!rows || rows.length === 0) return;
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    navigator.clipboard.writeText(csvContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCSV = () => {
    if (!rows || rows.length === 0) return;

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${title.toLowerCase().replace(/\s+/g, '_')}_resultados.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!rows || rows.length === 0) {
    return (
      <div className="table-empty-state">
        <p>No hay datos de iteración para mostrar aún. Ingresa los parámetros y presiona **Calcular**.</p>
      </div>
    );
  }

  return (
    <div className="iteration-table-card">
      <div className="table-header-toolbar">
        <h4 className="table-title">{title}</h4>
        <div className="table-actions">
          <button 
            type="button" 
            className="btn-secondary-sm" 
            onClick={handleCopyCSV} 
            title="Copiar como CSV"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            <span>{copied ? '¡Copiado!' : 'Copiar CSV'}</span>
          </button>
          <button 
            type="button" 
            className="btn-secondary-sm" 
            onClick={handleDownloadCSV} 
            title="Descargar archivo CSV"
          >
            <Download size={14} />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      <div className="table-responsive-container">
        <table className="custom-data-table">
          <thead>
            <tr>
              {headers.map((header, idx) => (
                <th key={idx}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td key={cIdx}>
                    {typeof cell === 'number' 
                      ? (Math.abs(cell) < 1e-4 && cell !== 0 ? cell.toExponential(5) : cell.toFixed(6)) 
                      : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
