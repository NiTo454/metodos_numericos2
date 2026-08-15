import React, { useState, useEffect } from 'react';
import MathBlock from '../../components/MathBlock';
import IterationTable from '../../components/IterationTable';
import DesmosWidget from '../../components/DesmosWidget';
import { solveInterpolation } from '../../utils/mathParser';
import { Play, Plus, Trash2, RotateCcw, AlertTriangle, CheckCircle2, TrendingUp, BookOpen, Calculator, FileText, Grid, ChevronDown, ChevronUp, Layers } from 'lucide-react';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function InterpolationModule() {
  const [showDesmos, setShowDesmos] = useState(false);
  const [activePreset, setActivePreset] = useState(0);

  // Input Points
  const [points, setPoints] = useState([
    { x: 1.0, y: 15.2 },
    { x: 3.0, y: 28.4 },
    { x: 5.0, y: 54.1 },
    { x: 7.0, y: 92.6 },
    { x: 10.0, y: 165.0 }
  ]);
  const [xTarget, setXTarget] = useState('4.5');

  // Solution
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const presets = [
    {
      id: 0,
      title: 'Caso Reactor Químico',
      mathFormula: 'T(t) \\text{ en } t = 4.5\\text{ s}',
      desc: 'Temperatura T(°C) a los t = 1, 3, 5, 7, 10 s',
      points: [
        { x: 1.0, y: 15.2 },
        { x: 3.0, y: 28.4 },
        { x: 5.0, y: 54.1 },
        { x: 7.0, y: 92.6 },
        { x: 10.0, y: 165.0 }
      ],
      xTarget: '4.5'
    },
    {
      id: 1,
      title: 'Curva de Rendimiento',
      mathFormula: 'P(x) \\text{ en } x = 3.5',
      desc: 'Interpolación de datos experimentales discretos',
      points: [
        { x: 1.0, y: 3.0 },
        { x: 2.0, y: 6.0 },
        { x: 4.0, y: 11.0 },
        { x: 7.0, y: 18.0 }
      ],
      xTarget: '3.5'
    }
  ];

  // Auto calculate on change
  useEffect(() => {
    try {
      const res = solveInterpolation(points, parseFloat(xTarget) || 0);
      setResult(res);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message);
      setResult(null);
    }
  }, [points, xTarget]);

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setPoints(preset.points);
    setXTarget(preset.xTarget);
  };

  const handleAddPoint = () => {
    const lastX = points.length > 0 ? points[points.length - 1].x + 2 : 0;
    setPoints([...points, { x: lastX, y: 0 }]);
  };

  const handleRemovePoint = (index) => {
    if (points.length <= 2) {
      setErrorMsg('Se requieren al menos 2 puntos para interpolar.');
      return;
    }
    const updated = points.filter((_, idx) => idx !== index);
    setPoints(updated);
  };

  const handlePointChange = (index, field, value) => {
    const updated = [...points];
    updated[index][field] = parseFloat(value) || 0;
    setPoints(updated);
  };

  const getChartData = () => {
    if (!result) return null;

    const sortedPts = [...points].sort((a, b) => a.x - b.x);
    const minX = Math.min(...sortedPts.map(p => p.x)) - 1;
    const maxX = Math.max(...sortedPts.map(p => p.x)) + 1;
    const step = (maxX - minX) / 100;

    const curveLabels = [];
    const curveY = [];

    for (let x = minX; x <= maxX; x += step) {
      curveLabels.push(x.toFixed(2));
      curveY.push(result.evalPolynomial(x));
    }

    return {
      labels: curveLabels,
      datasets: [
        {
          label: 'Polinomio Interpolador P(x)',
          data: curveY,
          borderColor: '#2563eb',
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0.3
        },
        {
          label: 'Nodos de Datos (x_i, y_i)',
          data: sortedPts.map(pt => ({ x: pt.x.toFixed(2), y: pt.y })),
          borderColor: '#d97706',
          backgroundColor: '#d97706',
          pointRadius: 6,
          showLine: false
        },
        {
          label: `Objetivo Evaluado x = ${xTarget}`,
          data: curveLabels.map(x => (Math.abs(parseFloat(x) - parseFloat(xTarget)) < step ? result.newtonVal : null)),
          borderColor: '#059669',
          backgroundColor: '#059669',
          pointRadius: 8,
          pointStyle: 'rectRot',
          showLine: false
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#334155', font: { family: 'Inter', size: 12 } }
      }
    },
    scales: {
      x: {
        title: { display: true, text: 'x', color: '#2563eb' },
        ticks: { color: '#64748b' },
        grid: { color: 'rgba(0, 0, 0, 0.05)' }
      },
      y: {
        title: { display: true, text: 'y', color: '#2563eb' },
        ticks: { color: '#64748b' },
        grid: { color: 'rgba(0, 0, 0, 0.05)' }
      }
    }
  };

  const diffHeaders = ['i', 'x_i', 'f[x_i] (a_0)', '1ª Dif. (a_1)', '2ª Dif. (a_2)', '3ª Dif. (a_3)'];
  const diffRows = result ? result.diffTable.map((row, i) => [
    i,
    points[i] ? points[i].x : '-',
    ...row.slice(0, 4)
  ]) : [];

  return (
    <div className="module-scroll-wrapper">
      {/* Banner */}
      <div className="module-header-badge">
        <TrendingUp size={28} className="icon-cyan" />
        <div>
          <h2 className="module-main-title">Módulo 2: Interpolación Numérica</h2>
          <p className="module-main-subtitle">Métodos de Lagrange y Diferencias Divididas de Newton</p>
        </div>
      </div>

      {/* TEORÍA */}
      <div className="theory-card">
        <h3 className="section-subtitle">
          <BookOpen size={20} />
          <span>Teoría y Formulación Polinomial</span>
        </h3>

        <div className="formula-box">
          <h4 className="formula-title">1. Polinomio Interpolador de Lagrange:</h4>
          <MathBlock math="P_n(x) = \sum_{i=0}^{n} y_i L_i(x) \quad \text{donde } L_i(x) = \prod_{j \neq i}^{n} \frac{x - x_j}{x_i - x_j}" displayMode={true} />

          <h4 className="formula-title" style={{ marginTop: '1.5rem' }}>2. Diferencias Divididas de Newton:</h4>
          <MathBlock math="P_n(x) = a_0 + a_1(x-x_0) + a_2(x-x_0)(x-x_1) + \dots + a_n \prod_{j=0}^{n-1}(x-x_j)" displayMode={true} />
        </div>
      </div>

      {/* CALCULADORA */}
      <div className="calculator-card">
        <h3 className="section-subtitle">
          <Calculator size={20} />
          <span>Simulador y Calculadora de Nodos</span>
        </h3>

        {/* 1-Click Presets */}
        <div style={{ marginBottom: '1rem' }}>
          <span className="preset-title" style={{ display: 'block', marginBottom: '0.6rem' }}>
            Ejemplos de Aplicación (Selección Rápida):
          </span>
          <div className="preset-cards-grid">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`preset-card-item ${activePreset === p.id ? 'active' : ''}`}
                onClick={() => handleSelectPreset(p)}
              >
                <span className="preset-card-title">{p.title}</span>
                <span className="preset-card-formula"><MathBlock math={p.mathFormula} /></span>
                <span className="preset-card-desc">{p.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Giant Result Badge */}
        {result && (
          <div className="giant-result-badge animate-fade-in">
            <div className="result-main-group">
              <span className="result-tag-label">VALOR INTERPOLADO P({xTarget})</span>
              <span className="result-giant-value">P({xTarget}) = {result.newtonVal.toFixed(6)}</span>
            </div>
            <div className="result-metrics-pills">
              <div className="metric-pill">
                Lagrange: <strong>{result.lagrangeVal.toFixed(6)}</strong>
              </div>
              <div className="metric-pill">
                Newton: <strong>{result.newtonVal.toFixed(6)}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="calc-grid-layout">
          <div className="calc-inputs-pane">
            <div className="table-header-toolbar">
              <h4 className="pane-title">Nodos de Datos (x_i, y_i)</h4>
              <button type="button" className="btn-secondary-sm" onClick={handleAddPoint}>
                <Plus size={14} />
                <span>Añadir Punto</span>
              </button>
            </div>

            <div className="points-table-wrapper">
              <table className="custom-data-table">
                <thead>
                  <tr>
                    <th>Punto i</th>
                    <th>x_i</th>
                    <th>y_i = f(x_i)</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {points.map((pt, idx) => (
                    <tr key={idx}>
                      <td><strong>P_{idx}</strong></td>
                      <td>
                        <input
                          type="number"
                          step="any"
                          value={pt.x}
                          onChange={(e) => handlePointChange(idx, 'x', e.target.value)}
                          className="input-table-cell"
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="any"
                          value={pt.y}
                          onChange={(e) => handlePointChange(idx, 'y', e.target.value)}
                          className="input-table-cell"
                          required
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-icon-danger"
                          onClick={() => handleRemovePoint(idx)}
                          title="Eliminar punto"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="input-field" style={{ marginTop: '1.25rem' }}>
              <label>Evaluar Polinomio en x Objetivo:</label>
              <input
                type="number"
                step="any"
                value={xTarget}
                onChange={(e) => setXTarget(e.target.value)}
                required
              />
              <span className="field-hint">El valor de x donde deseas estimar el resultado.</span>
            </div>

            {errorMsg && (
              <div className="alert-banner alert-error">
                <AlertTriangle size={18} />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          <div className="calc-graph-pane">
            <h4 className="pane-title">Curva Interpolada P(x)</h4>
            <div className="chart-canvas-wrapper">
              {getChartData() ? (
                <Line data={getChartData()} options={chartOptions} />
              ) : (
                <div className="chart-placeholder">
                  <p>Ingresa los puntos para generar la curva.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="calc-table-section">
          <IterationTable
            headers={diffHeaders}
            rows={diffRows}
            title="Matriz de Diferencias Divididas de Newton"
          />
        </div>
      </div>

      {/* EJEMPLO PRÁCTICO */}
      <div className="example-card">
        <div className="example-header-bar">
          <div>
            <h3 className="section-subtitle">
              <FileText size={20} />
              <span>Ejemplo Práctico Resuelto Paso a Paso</span>
            </h3>
            <p className="example-subtitle">Caso de Estudio: Perfil de temperatura en reactor químico batch</p>
          </div>
          <button type="button" className="btn-accent" onClick={() => handleSelectPreset(presets[0])}>
            <Layers size={16} />
            <span>Cargar en Simulador</span>
          </button>
        </div>

        <div className="example-content">
          <p>
            **Planteamiento del Problema:** Se registraron las temperaturas <MathBlock math="T (^\circ\text{C})" /> a diferentes tiempos <MathBlock math="t (\text{s})" />.
            Estimar la temperatura en <strong><MathBlock math="t = 4.5\text{ s}" /></strong>.
          </p>

          <ol className="step-by-step-list">
            <li>
              <strong>Paso 1: Primeras Diferencias Divididas</strong>
              <MathBlock math="f[t_0, t_1] = \frac{28.4 - 15.2}{3.0 - 1.0} = 6.60" displayMode={true} />
            </li>
            <li>
              <strong>Paso 2: Evaluación en t = 4.5 s</strong>
              <MathBlock math="P(4.5) = 15.2 + 6.60(4.5 - 1.0) + 1.5625(4.5 - 1.0)(4.5 - 3.0) = 46.5031^\circ\text{C}" displayMode={true} />
            </li>
          </ol>
        </div>
      </div>

      {/* DESMOS */}
      <div className="desmos-accordion-card">
        <button 
          type="button" 
          className="desmos-toggle-btn"
          onClick={() => setShowDesmos(!showDesmos)}
        >
          <div className="btn-label-group">
            <Grid size={18} className="icon-cyan" />
            <span>GeoGebra / Desmos Sandbox Embebido</span>
          </div>
          {showDesmos ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {showDesmos && (
          <div className="desmos-content-pane animate-fade-in">
            <DesmosWidget initialExpression="y = (x-1)(x-2) + 3" />
          </div>
        )}
      </div>
    </div>
  );
}
