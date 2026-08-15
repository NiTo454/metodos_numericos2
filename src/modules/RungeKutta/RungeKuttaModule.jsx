import React, { useState, useEffect, useId } from 'react';
import MathBlock from '../../components/MathBlock';
import IterationTable from '../../components/IterationTable';
import DesmosWidget from '../../components/DesmosWidget';
import MathKeypad from '../../components/MathKeypad';
import { solveRungeKutta4 } from '../../utils/mathParser';
import { Play, RotateCcw, AlertTriangle, CheckCircle2, Activity, BookOpen, Calculator, FileText, Grid, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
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

export default function RungeKuttaModule() {
  const [showDesmos, setShowDesmos] = useState(false);
  const [activePreset, setActivePreset] = useState(0);

  const funcId = useId();
  const x0ValId = useId();
  const y0ValId = useId();
  const hValId = useId();
  const xEndValId = useId();

  // Inputs
  const [funcStr, setFuncStr] = useState('-0.1 * (y - 20)');
  const [x0Val, setX0Val] = useState('0');
  const [y0Val, setY0Val] = useState('80');
  const [hVal, setHVal] = useState('1.0');
  const [xEndVal, setXEndVal] = useState('5.0');

  // Solution
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const presets = [
    {
      id: 0,
      title: '🌡️ Enfriamiento de Newton',
      desc: 'dT/dt = -0.1(T - 20) con T(0)=80°C a t=5 min (h=1 min)',
      func: '-0.1 * (y - 20)',
      x0: '0',
      y0: '80',
      h: '1.0',
      xEnd: '5.0'
    },
    {
      id: 1,
      title: '📈 EDO Lineal dy/dx = x + y',
      desc: 'dy/dx = x + y con y(0)=1 hasta x=2 (h=0.2)',
      func: 'x + y',
      x0: '0',
      y0: '1',
      h: '0.2',
      xEnd: '2.0'
    }
  ];

  // Auto calculate
  useEffect(() => {
    try {
      const res = solveRungeKutta4({
        funcStr,
        x0Val: parseFloat(x0Val) || 0,
        y0Val: parseFloat(y0Val) || 0,
        hVal: parseFloat(hVal) || 0.1,
        xEndVal: parseFloat(xEndVal) || 1
      });
      setResult(res);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message);
      setResult(null);
    }
  }, [funcStr, x0Val, y0Val, hVal, xEndVal]);

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setFuncStr(preset.func);
    setX0Val(preset.x0);
    setY0Val(preset.y0);
    setHVal(preset.h);
    setXEndVal(preset.xEnd);
  };

  const handleInsertSymbol = (symbol) => {
    setFuncStr((prev) => prev + symbol);
  };

  const getChartData = () => {
    if (!result) return null;

    const xLabels = result.steps.map(s => s.x.toFixed(2));
    const yValues = result.steps.map(s => s.y);

    return {
      labels: xLabels,
      datasets: [
        {
          label: 'Solución Numérica RK4 y(x)',
          data: yValues,
          borderColor: '#d946ef',
          backgroundColor: 'rgba(217, 70, 239, 0.2)',
          borderWidth: 3,
          pointRadius: 6,
          pointHoverRadius: 9,
          tension: 0.2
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
        title: { display: true, text: 'x (ó tiempo t)', color: '#ff2a85' },
        ticks: { color: '#94a3b8', font: { family: 'Fira Code' } },
        grid: { color: 'rgba(255, 42, 133, 0.08)' }
      },
      y: {
        title: { display: true, text: 'y(x)', color: '#ff2a85' },
        ticks: { color: '#94a3b8', font: { family: 'Fira Code' } },
        grid: { color: 'rgba(255, 42, 133, 0.08)' }
      }
    }
  };

  const tableHeaders = ['Paso i', 'x_i', 'y_i', 'k_1', 'k_2', 'k_3', 'k_4', 'y_{i+1}'];
  const tableRows = result ? result.steps.slice(1).map(s => [
    s.step,
    s.xPrev,
    s.yPrev,
    s.k1,
    s.k2,
    s.k3,
    s.k4,
    s.y
  ]) : [];

  return (
    <div className="module-scroll-wrapper">
      {/* Banner */}
      <div className="module-header-badge">
        <Activity size={28} className="icon-cyan" />
        <div>
          <h2 className="module-main-title">// MÓDULO_05: RUNGE_KUTTA_4</h2>
          <p className="module-main-subtitle">Solución de Ecuaciones Diferenciales Ordinarias dy/dx = f(x,y)</p>
        </div>
      </div>

      {/* TEORÍA */}
      <div className="theory-card">
        <h3 className="section-subtitle">
          <BookOpen size={20} />
          <span>// FÓRMULAS_DE_PENDIENTES_RK4</span>
        </h3>

        <div className="formula-box">
          <h4 className="formula-title">// ALGORITMO_RK4_DE_CUARTO_ORDEN:</h4>
          <MathBlock math="k_1 = f(x_i, y_i)" displayMode={true} />
          <MathBlock math="k_2 = f\left(x_i + \frac{h}{2}, y_i + \frac{h}{2} k_1\right)" displayMode={true} />
          <MathBlock math="k_3 = f\left(x_i + \frac{h}{2}, y_i + \frac{h}{2} k_2\right)" displayMode={true} />
          <MathBlock math="k_4 = f\left(x_i + h, y_i + h k_3\right)" displayMode={true} />
          <MathBlock math="y_{i+1} = y_i + \frac{h}{6} (k_1 + 2k_2 + 2k_3 + k_4)" displayMode={true} />
        </div>
      </div>

      {/* CALCULADORA */}
      <div className="calculator-card">
        <h3 className="section-subtitle">
          <Calculator size={20} />
          <span>// SIMULADOR_DE_EDO_EN_TIEMPO_REAL</span>
        </h3>

        {/* 1-Click Presets */}
        <div style={{ marginBottom: '1rem' }}>
          <span className="preset-title" style={{ display: 'block', marginBottom: '0.6rem' }}>
            ⚡ Seleccionar Caso de Ejemplo (1 Solo Toque para la Profesora):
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
                <span className="preset-card-desc">{p.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Giant Result Badge */}
        {result && (
          <div className="giant-result-badge animate-fade-in">
            <div className="result-main-group">
              <span className="result-tag-label">🔄 RESULTADO FINAL EDO y({result.finalX.toFixed(2)})</span>
              <span className="result-giant-value">y({result.finalX.toFixed(2)}) = {result.finalY.toFixed(6)}</span>
            </div>
            <div className="result-metrics-pills">
              <div className="metric-pill">
                Pasos Totales: <strong>{result.steps.length - 1}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="calc-grid-layout">
          <div className="calc-inputs-pane">
            <MathKeypad
              onInsertSymbol={handleInsertSymbol}
              presets={[]}
              onSelectPreset={() => {}}
            />

            <form onSubmit={(e) => e.preventDefault()} className="calc-form">
              <div className="input-field">
                <label htmlFor={funcId}>FUNCIÓN dy/dx = f(x,y):</label>
                <input
                  id={funcId}
                  type="text"
                  value={funcStr}
                  onChange={(e) => setFuncStr(e.target.value)}
                  placeholder="ej. -0.1 * (y - 20) ó x + y"
                  required
                />
              </div>

              <div className="input-row-2">
                <div className="input-field">
                  <label htmlFor={x0ValId}>CONDICIÓN_INICIAL x₀:</label>
                  <input
                    id={x0ValId}
                    type="number"
                    step="any"
                    value={x0Val}
                    onChange={(e) => setX0Val(e.target.value)}
                    required
                  />
                </div>

                <div className="input-field">
                  <label htmlFor={y0ValId}>CONDICIÓN_INICIAL y₀ = y(x₀):</label>
                  <input
                    id={y0ValId}
                    type="number"
                    step="any"
                    value={y0Val}
                    onChange={(e) => setY0Val(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-row-2">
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
                </div>

                <div className="input-field">
                  <label htmlFor={xEndValId}>PUNTO_FINAL (x_final):</label>
                  <input
                    id={xEndValId}
                    type="number"
                    step="any"
                    value={xEndVal}
                    onChange={(e) => setXEndVal(e.target.value)}
                    required
                  />
                </div>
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
            <h4 className="pane-title">// TRAYECTORIA_SOLUCIÓN_y(x)</h4>
            <div className="chart-canvas-wrapper">
              {getChartData() ? (
                <Line data={getChartData()} options={chartOptions} />
              ) : (
                <div className="chart-placeholder">
                  <p>// Ingresa los parámetros para graficar la solución.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="calc-table-section">
          <IterationTable
            headers={tableHeaders}
            rows={tableRows}
            title="// TABLA_DE_PENDIENTES_k1_..._k4_Y_PASOS_RK4"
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
            <p className="example-subtitle">Caso: Ley de Enfriamiento de Newton</p>
          </div>
          <button type="button" className="btn-accent" onClick={() => handleSelectPreset(presets[0])}>
            <Sparkles size={16} />
            <span>[SIMULAR ESTE CASO EN VIVO]</span>
          </button>
        </div>

        <div className="example-content">
          <p>
            **Planteamiento:** Enfriamiento a <MathBlock math="T_0 = 80^\circ\text{C}" /> en habitación a <MathBlock math="T_{\text{amb}} = 20^\circ\text{C}" /> con <MathBlock math="\frac{dT}{dt} = -0.1(T - 20)" />.
            Calcular temperatura en <MathBlock math="t = 5\text{ min}" />.
          </p>

          <ol className="step-by-step-list">
            <li>
              <strong>Paso 1: Cálculo del primer paso por RK4</strong>
              <MathBlock math="T_1 = 80 + \frac{1.0}{6}[-6.0 + 2(-5.70) + 2(-5.715) - 5.4285] = 74.240^\circ\text{C}" displayMode={true} />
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
            <DesmosWidget initialExpression="y = 20 + 60e^{-0.1x}" />
          </div>
        )}
      </div>
    </div>
  );
}
