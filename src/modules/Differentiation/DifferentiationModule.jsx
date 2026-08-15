import React, { useState, useId } from 'react';
import MathBlock from '../../components/MathBlock';
import IterationTable from '../../components/IterationTable';
import DesmosWidget from '../../components/DesmosWidget';
import MathKeypad from '../../components/MathKeypad';
import { solveDifferentiation, evalFunction } from '../../utils/mathParser';
import { Play, RotateCcw, AlertTriangle, CheckCircle2, Variable, BookOpen, Calculator, FileText, Grid, ChevronDown, ChevronUp } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function DifferentiationModule() {
  const [showDesmos, setShowDesmos] = useState(false);
  const funcId = useId();
  const exactDerivId = useId();
  const xValId = useId();
  const hValId = useId();

  // Inputs
  const [funcStr, setFuncStr] = useState('exp(-x) * sin(2*x)');
  const [exactDerivStr, setExactDerivStr] = useState('-exp(-x)*sin(2*x) + 2*exp(-x)*cos(2*x)');
  const [xVal, setXVal] = useState('1.0');
  const [hVal, setHVal] = useState('0.1');

  // Solution
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleInsertSymbol = (symbol) => {
    setFuncStr((prev) => prev + symbol);
  };

  const handleSelectPreset = (fn, deriv) => {
    setFuncStr(fn);
    if (deriv) setExactDerivStr(deriv);
    else setExactDerivStr('');
  };

  const presets = [
    { label: 'e⁻ˣ sin(2x)', value: 'exp(-x) * sin(2*x)', deriv: '-exp(-x)*sin(2*x) + 2*exp(-x)*cos(2*x)' },
    { label: '4.9x² + 12x', value: '4.9*x^2 + 12*x', deriv: '9.8*x + 12' },
    { label: 'x³ - 3x', value: 'x^3 - 3*x', deriv: '3*x^2 - 3' }
  ];

  // Calculate
  const handleCalculate = (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    try {
      const res = solveDifferentiation({
        funcStr,
        xVal: parseFloat(xVal),
        hVal: parseFloat(hVal),
        exactDerivStr
      });
      setResult(res);
    } catch (err) {
      setErrorMsg(err.message);
      setResult(null);
    }
  };

  // Load Example
  const handleLoadExample = () => {
    setFuncStr('4.9*x^2 + 12*x');
    setExactDerivStr('9.8*x + 12');
    setXVal('2.0');
    setHVal('0.05');
    setTimeout(() => {
      handleCalculate();
    }, 100);
  };

  // Chart Data
  const getChartData = () => {
    if (!result) return null;

    const center = parseFloat(xVal);
    const h = parseFloat(hVal);
    const step = 0.02;
    const span = 1.5;

    const xLabels = [];
    const yFunc = [];
    const yTangent = [];

    const fCenter = result.f_x;
    const slope = result.exact1 !== null ? result.exact1 : result.central1;

    for (let x = center - span; x <= center + span; x += step) {
      xLabels.push(x.toFixed(2));
      try {
        yFunc.push(evalFunction(funcStr, x));
      } catch {
        yFunc.push(null);
      }
      yTangent.push(fCenter + slope * (x - center));
    }

    return {
      labels: xLabels,
      datasets: [
        {
          label: 'f(x)',
          data: yFunc,
          borderColor: '#ff2a85',
          borderWidth: 3,
          pointRadius: 0
        },
        {
          label: 'Recta Tangente Exacta (Derivada)',
          data: yTangent,
          borderColor: '#10b981',
          borderWidth: 2,
          borderDash: [4, 4],
          pointRadius: 0
        },
        {
          label: 'Puntos Evaluados (x-h, x, x+h)',
          data: xLabels.map(x => {
            const xNum = parseFloat(x);
            if (
              Math.abs(xNum - center) < 0.015 ||
              Math.abs(xNum - (center + h)) < 0.015 ||
              Math.abs(xNum - (center - h)) < 0.015
            ) {
              return evalFunction(funcStr, xNum);
            }
            return null;
          }),
          borderColor: '#ff6b00',
          backgroundColor: '#ff6b00',
          pointRadius: 7,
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
        labels: { color: '#cbd5e1', font: { family: 'Fira Code', size: 12 } }
      }
    },
    scales: {
      x: {
        title: { display: true, text: 'x', color: '#ff2a85' },
        ticks: { color: '#94a3b8', font: { family: 'Fira Code' } },
        grid: { color: 'rgba(255, 42, 133, 0.08)' }
      },
      y: {
        title: { display: true, text: 'y', color: '#ff2a85' },
        ticks: { color: '#94a3b8', font: { family: 'Fira Code' } },
        grid: { color: 'rgba(255, 42, 133, 0.08)' }
      }
    }
  };

  const tableHeaders = ['Esquema de Diferencias', 'Fórmula de Aproximación', 'Orden de Error', 'Valor Aproximado', 'Error Relativo %'];
  const tableRows = result ? [
    ['Hacia Adelante (Forward)', 'f\'(x) ≈ [f(x+h) - f(x)] / h', 'O(h)', result.forward1, result.errors.forward ? `${result.errors.forward.relErr.toFixed(4)}%` : '-'],
    ['Hacia Atrás (Backward)', 'f\'(x) ≈ [f(x) - f(x-h)] / h', 'O(h)', result.backward1, result.errors.backward ? `${result.errors.backward.relErr.toFixed(4)}%` : '-'],
    ['Centrada (Central 1ª)', 'f\'(x) ≈ [f(x+h) - f(x-h)] / (2h)', 'O(h²)', result.central1, result.errors.central ? `${result.errors.central.relErr.toFixed(4)}%` : '-'],
    ['Centrada 2ª Derivada', 'f\'\'(x) ≈ [f(x+h) - 2f(x) + f(x-h)] / h²', 'O(h²)', result.central2, 'N/A']
  ] : [];

  return (
    <div className="module-scroll-wrapper">
      {/* Banner */}
      <div className="module-header-badge">
        <Variable size={26} className="icon-cyan" />
        <div>
          <h2 className="module-main-title">// MÓDULO_03: DERIVACIÓN_NUMÉRICA</h2>
          <p className="module-main-subtitle">Esquemas de Diferencias Finitas (Adelante, Atrás, Centrada)</p>
        </div>
      </div>

      {/* TEORÍA */}
      <div className="theory-card">
        <h3 className="section-subtitle">
          <BookOpen size={20} />
          <span>// FORMULACIÓN_MATEMÁTICA_DIFERENCIAS_FINITAS</span>
        </h3>

        <div className="formula-box">
          <h4 className="formula-title">// 1. DIFERENCIA_HACIA_ADELANTE:</h4>
          <MathBlock math="f'(x) = \frac{f(x+h) - f(x)}{h} + O(h)" displayMode={true} />

          <h4 className="formula-title" style={{ marginTop: '1.5rem' }}>// 2. DIFERENCIA_CENTRADA_(MAYOR_PRECISIÓN):</h4>
          <MathBlock math="f'(x) = \frac{f(x+h) - f(x-h)}{2h} + O(h^2)" displayMode={true} />
        </div>
      </div>

      {/* CALCULADORA */}
      <div className="calculator-card">
        <h3 className="section-subtitle">
          <Calculator size={20} />
          <span>// CALCULADORA_DE_DERIVADAS</span>
        </h3>

        <div className="calc-grid-layout">
          <div className="calc-inputs-pane">
            <MathKeypad
              onInsertSymbol={handleInsertSymbol}
              presets={presets}
              onSelectPreset={handleSelectPreset}
            />

            <form onSubmit={handleCalculate} className="calc-form">
              <div className="input-field">
                <label htmlFor={funcId}>FUNCIÓN f(x):</label>
                <input
                  id={funcId}
                  type="text"
                  value={funcStr}
                  onChange={(e) => setFuncStr(e.target.value)}
                  placeholder="ej. exp(-x) * sin(2*x)"
                  required
                />
              </div>

              <div className="input-field">
                <label htmlFor={exactDerivId}>DERIVADA EXACTA f'(x) (OPCIONAL):</label>
                <input
                  id={exactDerivId}
                  type="text"
                  value={exactDerivStr}
                  onChange={(e) => setExactDerivStr(e.target.value)}
                  placeholder="Opcional para comparar error real"
                />
              </div>

              <div className="input-row-2">
                <div className="input-field">
                  <label htmlFor={xValId}>PUNTO_EVALUACIÓN (x):</label>
                  <input
                    id={xValId}
                    type="number"
                    step="any"
                    value={xVal}
                    onChange={(e) => setXVal(e.target.value)}
                    required
                  />
                  <span className="field-hint">📌 Valor de x donde queremos la derivada.</span>
                </div>

                <div className="input-field">
                  <label htmlFor={hValId}>TAMAÑO_PASO (h):</label>
                  <input
                    id={hValId}
                    type="number"
                    step="any"
                    value={hVal}
                    onChange={(e) => setHVal(e.target.value)}
                    required
                  />
                  <span className="field-hint">📏 Distancia entre muestras (ej. 0.1 o 0.05).</span>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  <Play size={16} />
                  <span>[CALCULAR_DERIVADAS]</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setFuncStr('exp(-x) * sin(2*x)');
                    setExactDerivStr('-exp(-x)*sin(2*x) + 2*exp(-x)*cos(2*x)');
                    setXVal('1.0');
                    setHVal('0.1');
                    setResult(null);
                    setErrorMsg('');
                  }}
                >
                  <RotateCcw size={16} />
                  <span>[REINICIAR]</span>
                </button>
              </div>
            </form>

            {errorMsg && (
              <div className="alert-banner alert-error">
                <AlertTriangle size={18} />
                <span>{errorMsg}</span>
              </div>
            )}

            {result && (
              <div className="alert-banner alert-success">
                <CheckCircle2 size={20} />
                <div>
                  <strong>// DERIVADA_CALCULADA</strong>
                  <p>
                    • Dif. Centrada: <code>{result.central1.toFixed(6)}</code> (Error: {result.errors.central.relErr.toFixed(4)}%)
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="calc-graph-pane">
            <h4 className="pane-title">// RECTA_TANGENTE_Y_MUESTREO</h4>
            <div className="chart-canvas-wrapper">
              {getChartData() ? (
                <Line data={getChartData()} options={chartOptions} />
              ) : (
                <div className="chart-placeholder">
                  <p>// Toca <strong>[CALCULAR_DERIVADAS]</strong> para ver la gráfica.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="calc-table-section">
          <IterationTable
            headers={tableHeaders}
            rows={tableRows}
            title="// TABLA_COMPARATIVA_DIFERENCIAS_FINITAS"
          />
        </div>
      </div>

      {/* EJEMPLO PRÁCTICO */}
      <div className="example-card">
        <div className="example-header-bar">
          <div>
            <h3 className="section-subtitle">
              <FileText size={20} />
              <span>// EJEMPLO_PRÁCTICO_RESUELTO</span>
            </h3>
            <p className="example-subtitle">Caso: Velocidad instantánea v(t) de un cohete</p>
          </div>
          <button type="button" className="btn-accent" onClick={handleLoadExample}>
            <Play size={16} />
            <span>[CARGAR_EJEMPLO]</span>
          </button>
        </div>

        <div className="example-content">
          <p>
            **Planteamiento:** Posición <MathBlock math="s(t) = 4.9 t^2 + 12 t" /> m. Calcular la velocidad en <strong><MathBlock math="t = 2.0\text{ s}" /></strong> con paso <MathBlock math="h = 0.05\text{ s}" />.
          </p>

          <ol className="step-by-step-list">
            <li>
              <strong>Paso 1: Aplicar Diferencia Centrada</strong>
              <MathBlock math="v(2.0) \approx \frac{s(2.05) - s(1.95)}{2(0.05)} = 31.65\text{ m/s}" displayMode={true} />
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
            <span>// SANDBOX_GEOGEBRA_DESMOS</span>
          </div>
          {showDesmos ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {showDesmos && (
          <div className="desmos-content-pane animate-fade-in">
            <DesmosWidget initialExpression="y = 4.9x^2 + 12x" />
          </div>
        )}
      </div>
    </div>
  );
}
