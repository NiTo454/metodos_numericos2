import React from 'react';
import MathBlock from './MathBlock';
import { Zap, Calculator } from 'lucide-react';

export default function MathKeypad({ onInsertSymbol, presets = [], onSelectPreset }) {
  const symbols = [
    { label: 'x', value: 'x' },
    { label: 'x²', value: 'x^2' },
    { label: 'xⁿ', value: '^' },
    { label: '√x', value: 'sqrt()' },
    { label: 'sin(x)', value: 'sin()' },
    { label: 'cos(x)', value: 'cos()' },
    { label: 'eⁿ', value: 'exp()' },
    { label: '+', value: '+' },
    { label: '−', value: '-' },
    { label: '×', value: '*' },
    { label: '÷', value: '/' }
  ];

  return (
    <div className="math-keypad-container">
      {/* Preset pills with KaTeX formatting */}
      {presets.length > 0 && (
        <div className="presets-pill-group">
          <span className="preset-title">
            <Zap size={14} style={{ display: 'inline', marginRight: '4px' }} />
            Fórmulas Rápidas de Ejemplo:
          </span>
          {presets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              className="btn-preset-pill"
              onClick={() => onSelectPreset(preset.value, preset.deriv, preset.extra)}
            >
              <MathBlock math={preset.mathLabel || preset.label} />
            </button>
          ))}
        </div>
      )}

      {/* On-screen touch keypad */}
      <div className="touch-keypad-bar">
        <span className="keypad-title">
          <Calculator size={14} style={{ display: 'inline', marginRight: '4px' }} />
          Teclado Matemático Móvil:
        </span>
        <div className="symbols-grid">
          {symbols.map((sym, idx) => (
            <button
              key={idx}
              type="button"
              className="btn-symbol-touch"
              onClick={() => onInsertSymbol(sym.value)}
            >
              {sym.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
