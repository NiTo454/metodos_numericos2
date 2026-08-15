import React, { useState, useEffect, useId } from 'react';
import MathBlock from '../../components/MathBlock';
import IterationTable from '../../components/IterationTable';
import DesmosWidget from '../../components/DesmosWidget';
import MathKeypad from '../../components/MathKeypad';
import { solveNewtonRaphson, evalFunction } from '../../utils/mathParser';
import { Play, RotateCcw, AlertTriangle, CheckCircle2, Target, BookOpen, Calculator, FileText, Grid, ChevronDown, ChevronUp, Layers } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function NewtonRaphsonModule() {
  const [showDesmos, setShowDesmos] = useState(false);
  const [activePreset, setActivePreset] = useState(0);

  const funcId = useId();
  const derivId = useId();
  const x0Id = useId();
  const tolId = useId();
  const maxIterId = useId();

  // Inputs
  const [funcStr, setFuncStr] = useState('x^3 - 2*x - 5');
  const [userDerivStr, setUserDerivStr] = useState('3*x^2 - 2');
  const [x0, setX0] = useState('2.5');
  const [tol, setTol] = useState('0.0001');
  const [maxIter, setMaxIter] = useState('30');

  // Solution State
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // 1-Click Formal Presets
  const presets = [
    {
      id: 0,
      title: 'Caso Tanque Esférico',
      mathFormula: 'h^3 - 9h^2 + 28.647889 = 0',
      desc: 'Nivel de agua h en tanque de R=3m y V=30m³',
      func: 'x^3 - 9*x^2 + 28.647889',
      deriv: '3*x^2 - 18*x',
      x0: '1.0',
      tol: '0.00001',
      maxIter: '20'
    },
    {
      id: 1,
      title: 'Ecuación Polinomial',
      mathFormula: 'x^3 - 2x - 5 = 0',
      desc: 'Cálculo de raíz real cercana a x = 2.0',
      func: 'x^3 - 2*x - 5',
      deriv: '3*x^2 - 2',
      x0: '2.5',
      tol: '0.0001',
      maxIter: '30'
    },
    {
      id: 2,
      title: 'Ecuación Trascendente',
      mathFormula: 'e^{-x} - x = 0',
      desc: 'Intersección de función exponencial',
      func: 'exp(-x) - x',
      deriv: '-exp(-x) - 1',
      x0: '0.5',
      tol: '0.00001',
      maxIter: '25'
    }
  ];

  const keypadPresets = [
    { label: 'x^3 - 2x - 5', mathLabel: 'x^3 - 2x - 5', value: 'x^3 - 2*x - 5', deriv: '3*x^2 - 2' },
    { label: 'x^2 - 4', mathLabel: 'x^2 - 4', value: 'x^2 - 4', deriv: '2*x' },
    { label: 'sin(x) - x/2', mathLabel: '\\sin(x) - \\frac{x}{2}', value: 'sin(x) - x/2', deriv: 'cos(x) - 0.5' },
    { label: 'e^-x - x', mathLabel: 'e^{-x} - x', value: 'exp(-x) - x', deriv: '-exp(-x) - 1' }
  ];

  // Auto-calculate
  useEffect(() => {
    try {
      const res = solveNewtonRaphson({
        funcStr,
        x0: parseFloat(x0) || 0,
        tol: parseFloat(tol) || 1e-4,
        maxIter: parseInt(maxIter, 10) || 30,
        userDerivStr
      });
      setResult(res);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message);
      setResult(null);
    }
  }, [funcStr, userDerivStr, x0, tol, maxIter]);

  const handleSelectPresetCard = (preset) => {
    setActivePreset(preset.id);
    setFuncStr(preset.func);
    setUserDerivStr(preset.deriv);
    setX0(preset.x0);
    setTol(preset.tol);
    setMaxIter(preset.maxIter);
  };

  const handleInsertSymbol = (symbol) => {
    setFuncStr((prev) => prev + symbol);
  };

  const handleKeypadPreset = (fn, deriv) => {
    setFuncStr(fn);
    setUserDerivStr(deriv || '');
  };

  // Build Chart Data
  const getChartData = () => {
    if (!result || !result.root) return null;

    const center = result.root;
    const span = 3;
    const step = 0.05;
    const xVals = [];
    const yVals = [];
    const zeroLine = [];

    for (let x = center - span; x <= center + span; x += step) {
      xVals.push(x.toFixed(2));
      try {
        yVals.push(evalFunction(funcStr, x));
      } catch {
        yVals.push(null);
      }
      zeroLine.push(0);
    }

    return {
      labels: xVals,
      datasets: [
        {
          label: 'f(x)',
          data: yVals,
          borderColor: '#2563eb',
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0.2
        },
        {
          label: 'Eje f(x) = 0',
          data: zeroLine,
          borderColor: '#94a3b8',
          borderWidth: 1.5,
          borderDash: [5, 5],
          pointRadius: 0
        },
        {
          label: 'Raíz Encontrada',
          data: xVals.map(x => (Math.abs(parseFloat(x) - result.root) < 0.08 ? 0 : null)),
          borderColor: '#059669',
          backgroundColor: '#059669',
          pointRadius: 8,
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
        title: { display: true, text: 'f(x)', color: '#2563eb' },
        ticks: { color: '#64748b' },
        grid: { color: 'rgba(0, 0, 0, 0.05)' }
      }
    }
  };

  const tableHeaders = ['Iteración (n)', 'x_n', 'f(x_n)', "f'(x_n)", 'x_{n+1}', 'Error Rel. |E_a| %'];
  const tableRows = result ? result.iterations.map(it => [
    it.iter,
    it.x_n,
    it.fx_n,
    it.fprime_n,
    it.x_next,
    `${it.ea.toFixed(6)}%`
  ]) : [];

  return (
    <div className="module-scroll-wrapper">
      {/* Header Badge */}
      <div className="module-header-badge">
        <Target size={28} className="icon-cyan" />
        <div>
          <h2 className="module-main-title">Módulo 1: Método de Newton-Raphson</h2>
          <p className="module-main-subtitle">Cálculo de raíces en ecuaciones no lineales f(x) = 0</p>
        </div>
      </div>

      {/* TEORÍA */}
      <div className="theory-card">
        <h3 className="section-subtitle">
          <BookOpen size={20} />
          <span>Explicación Teórica y Algoritmo Recurrente</span>
        </h3>

        <div className="formula-box">
          <h4 className="formula-title">Ecuación Recurrente Fundamental:</h4>
          <MathBlock math="x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}" displayMode={true} />
        </div>

        <div className="theory-grid">
          <div className="theory-subcard">
            <h4>¿Cuándo se utiliza?</h4>
            <ul>
              <li>Cuando la función <MathBlock math="f(x)" /> es continua y derivable en el intervalo de interés.</li>
              <li>Se cuenta con una estimación inicial razonable <MathBlock math="x_0" />.</li>
            </ul>
          </div>
          <div className="theory-subcard">
            <h4>Ventajas Principales</h4>
            <ul>
              <li>**Convergencia Cuadrática**: Duplica el número de dígitos significativos correctos por iteración.</li>
              <li>Algoritmo directo de evaluación rápida.</li>
            </ul>
          </div>
          <div className="theory-subcard">
            <h4>Limitaciones</h4>
            <ul>
              <li>Si <MathBlock math="f'(x_n) \approx 0" />, se produce pendiente nula y falta de convergencia.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* CALCULADORA */}
      <div className="calculator-card">
        <h3 className="section-subtitle">
          <Calculator size={20} />
          <span>Simulador Numérico Interactivo</span>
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
                onClick={() => handleSelectPresetCard(p)}
              >
                <span className="preset-card-title">{p.title}</span>
                <span className="preset-card-formula"><MathBlock math={p.mathFormula} /></span>
                <span className="preset-card-desc">{p.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Giant Result Display */}
        {result && result.root !== null && (
          <div className="giant-result-badge animate-fade-in">
            <div className="result-main-group">
              <span className="result-tag-label">RAÍZ ESTIMADA (x)</span>
              <span className="result-giant-value">x = {result.root.toFixed(8)}</span>
            </div>
            <div className="result-metrics-pills">
              <div className="metric-pill">
                Iteraciones: <strong>{result.iterations.length}</strong>
              </div>
              <div className="metric-pill">
                Error |Eₐ|: <strong>{result.iterations[result.iterations.length - 1]?.ea.toFixed(6)}%</strong>
              </div>
            </div>
          </div>
        )}

        <div className="calc-grid-layout">
          <div className="calc-inputs-pane">
            <MathKeypad
              onInsertSymbol={handleInsertSymbol}
              presets={keypadPresets}
              onSelectPreset={handleKeypadPreset}
            />

            <form onSubmit={(e) => e.preventDefault()} className="calc-form">
              <div className="input-field">
                <label htmlFor={funcId}>Función f(x):</label>
                <input
                  id={funcId}
                  type="text"
                  value={funcStr}
                  onChange={(e) => setFuncStr(e.target.value)}
                  placeholder="ej. x^3 - 2*x - 5"
                  required
                />
              </div>

              <div className="input-field">
                <label htmlFor={derivId}>Derivada f'(x) (Opcional):</label>
                <input
                  id={derivId}
                  type="text"
                  value={userDerivStr}
                  onChange={(e) => setUserDerivStr(e.target.value)}
                  placeholder="Si se omite, se calculará numéricamente"
                />
              </div>

              <div className="input-row-3">
                <div className="input-field">
                  <label htmlFor={x0Id}>Punto Inicial (x₀):</label>
                  <input
                    id={x0Id}
                    type="number"
                    step="any"
                    value={x0}
                    onChange={(e) => setX0(e.target.value)}
                    required
                  />
                  <span className="field-hint">Estimación inicial de la raíz.</span>
                </div>

                <div className="input-field">
                  <label htmlFor={tolId}>Tolerancia (ε):</label>
                  <input
                    id={tolId}
                    type="number"
                    step="any"
                    value={tol}
                    onChange={(e) => setTol(e.target.value)}
                    required
                  />
                  <span className="field-hint">Tolerancia de convergencia.</span>
                </div>

                <div className="input-field">
                  <label htmlFor={maxIterId}>Máx. Iteraciones:</label>
                  <input
                    id={maxIterId}
                    type="number"
                    value={maxIter}
                    onChange={(e) => setMaxIter(e.target.value)}
                    required
                  />
                  <span className="field-hint">Límite de seguridad.</span>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-primary" onClick={() => {}}>
                  <Play size={16} />
                  <span>Calcular Raíz</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setFuncStr('x^3 - 2*x - 5');
                    setUserDerivStr('3*x^2 - 2');
                    setX0('2.5');
                    setTol('0.0001');
                    setMaxIter('30');
                    setResult(null);
                    setErrorMsg('');
                  }}
                >
                  <RotateCcw size={16} />
                  <span>Restablecer</span>
                </button>
              </div>
            </form>

            {errorMsg && (
              <div className="alert-banner alert-error">
                <AlertTriangle size={18} />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          <div className="calc-graph-pane">
            <h4 className="pane-title">Representación Gráfica de f(x)</h4>
            <div className="chart-canvas-wrapper">
              {getChartData() ? (
                <Line data={getChartData()} options={chartOptions} />
              ) : (
                <div className="chart-placeholder">
                  <p>Ingresa los parámetros para actualizar la gráfica.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="calc-table-section">
          <IterationTable
            headers={tableHeaders}
            rows={tableRows}
            title="Tabla de Iteraciones del Método de Newton-Raphson"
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
            <p className="example-subtitle">Caso de Estudio: Nivel de agua en tanque esférico</p>
          </div>
          <button type="button" className="btn-accent" onClick={() => handleSelectPresetCard(presets[0])}>
            <Layers size={16} />
            <span>Cargar en Simulador</span>
          </button>
        </div>

        <div className="example-content">
          <p>
            **Planteamiento del Problema:** Un tanque esférico de almacenamiento con un radio de <MathBlock math="R = 3\text{ m}" /> contiene un volumen de agua de <MathBlock math="V = 30\text{ m}^3" />.
            Determinar la profundidad <MathBlock math="h" /> a la cual llega el nivel de agua.
          </p>

          <div className="formula-box">
            <MathBlock math="f(h) = h^3 - 9h^2 + 28.647889 = 0" displayMode={true} />
            <MathBlock math="f'(h) = 3h^2 - 18h" displayMode={true} />
          </div>

          <ol className="step-by-step-list">
            <li>
              <strong>Paso 1: Primera Iteración con <MathBlock math="h_0 = 1.0\text{ m}" /></strong>
              <MathBlock math="h_1 = 1.0 - \frac{f(1.0)}{f'(1.0)} = 1.0 - \frac{20.647889}{-15.0} = 2.376526\text{ m}" displayMode={true} />
            </li>
            <li>
              <strong>Resultado Final:</strong>
              <p>Tras 4 iteraciones el método converge a: <strong><MathBlock math="h = 2.0269\text{ m}" /></strong>.</p>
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
            <DesmosWidget initialExpression="y = x^3 - 2x - 5" />
          </div>
        )}
      </div>
    </div>
  );
}
