import React, { useState, useEffect, useId } from 'react';
import MathBlock from '../../components/MathBlock';
import IterationTable from '../../components/IterationTable';
import DesmosWidget from '../../components/DesmosWidget';
import MathKeypad from '../../components/MathKeypad';
import { solveIntegration, evalFunction } from '../../utils/mathParser';
import { Play, RotateCcw, AlertTriangle, CheckCircle2, BarChart3, BookOpen, Calculator, FileText, Grid, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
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

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function IntegrationModule() {
  const [showDesmos, setShowDesmos] = useState(false);
  const [activePreset, setActivePreset] = useState(0);

  const funcId = useId();
  const aValId = useId();
  const bValId = useId();
  const nValId = useId();
  const methodId = useId();

  // Inputs
  const [funcStr, setFuncStr] = useState('100 / (1 + x^2)');
  const [aVal, setAVal] = useState('0');
  const [bVal, setBVal] = useState('4');
  const [nVal, setNVal] = useState('6');
  const [method, setMethod] = useState('simpson13');

  // Solution
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const presets = [
    {
      id: 0,
      title: '⚙️ Pistón Hidráulico',
      desc: 'Fuerza F(x) = 100/(1+x²) de x=0 a x=4 con n=6 (Simpson 1/3)',
      func: '100 / (1 + x^2)',
      a: '0',
      b: '4',
      n: '6',
      method: 'simpson13'
    },
    {
      id: 1,
      title: '📊 Área Parábola x²',
      desc: 'Integral de x² de a=0 a b=3 con n=4 (Trapecio)',
      func: 'x^2',
      a: '0',
      b: '3',
      n: '4',
      method: 'trapezoid'
    },
    {
      id: 2,
      title: '🌊 Onda Senoidal sin(x)',
      desc: 'Integral de sin(x) de 0 a π con n=6 (Simpson 3/8)',
      func: 'sin(x)',
      a: '0',
      b: '3.14159265',
      n: '6',
      method: 'simpson38'
    }
  ];

  // Auto calculate
  useEffect(() => {
    try {
      const res = solveIntegration({
        funcStr,
        aVal: parseFloat(aVal) || 0,
        bVal: parseFloat(bVal) || 1,
        nVal: parseInt(nVal, 10) || 4,
        method
      });
      setResult(res);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message);
      setResult(null);
    }
  }, [funcStr, aVal, bVal, nVal, method]);

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    setFuncStr(preset.func);
    setAVal(preset.a);
    setBVal(preset.b);
    setNVal(preset.n);
    setMethod(preset.method);
  };

  const handleInsertSymbol = (symbol) => {
    setFuncStr((prev) => prev + symbol);
  };

  const getChartData = () => {
    if (!result) return null;

    const a = parseFloat(aVal);
    const b = parseFloat(bVal);
    const step = (b - a) / 80;

    const xLabels = [];
    const yFunc = [];
    const shadedY = [];

    for (let x = a - 0.5; x <= b + 0.5; x += step) {
      xLabels.push(x.toFixed(2));
      try {
        const val = evalFunction(funcStr, x);
        yFunc.push(val);
        if (x >= a - 1e-5 && x <= b + 1e-5) {
          shadedY.push(val);
        } else {
          shadedY.push(null);
        }
      } catch {
        yFunc.push(null);
        shadedY.push(null);
      }
    }

    return {
      labels: xLabels,
      datasets: [
        {
          label: 'Área Integrada Sombreada',
          data: shadedY,
          fill: true,
          backgroundColor: 'rgba(255, 42, 133, 0.25)',
          borderColor: 'transparent',
          pointRadius: 0
        },
        {
          label: 'f(x)',
          data: yFunc,
          borderColor: '#ff2a85',
          borderWidth: 3,
          pointRadius: 0
        },
        {
          label: 'Nodos x_i',
          data: xLabels.map(x => {
            const xNum = parseFloat(x);
            const node = result.points.find(p => Math.abs(p.x - xNum) < step / 2);
            return node ? node.y : null;
          }),
          borderColor: '#ff6b00',
          backgroundColor: '#ff6b00',
          pointRadius: 6,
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
        title: { display: true, text: 'f(x)', color: '#ff2a85' },
        ticks: { color: '#94a3b8', font: { family: 'Fira Code' } },
        grid: { color: 'rgba(255, 42, 133, 0.08)' }
      }
    }
  };

  const tableHeaders = ['Subintervalo i', 'x_i', 'f(x_i)', 'Ponderación (Coeficiente)'];
  const getWeight = (i, n, m) => {
    if (i === 0 || i === n) return 1;
    if (m === 'trapezoid') return 2;
    if (m === 'simpson13') return i % 2 === 1 ? 4 : 2;
    if (m === 'simpson38') return i % 3 === 0 ? 2 : 3;
    return 1;
  };

  const tableRows = result ? result.points.map(pt => [
    pt.index,
    pt.x,
    pt.y,
    getWeight(pt.index, result.n, method)
  ]) : [];

  return (
    <div className="module-scroll-wrapper">
      {/* Banner */}
      <div className="module-header-badge">
        <BarChart3 size={28} className="icon-cyan" />
        <div>
          <h2 className="module-main-title">// MÓDULO_04: INTEGRACIÓN_NUMÉRICA</h2>
          <p className="module-main-subtitle">Reglas del Trapecio y Simpson (1/3 y 3/8)</p>
        </div>
      </div>

      {/* TEORÍA */}
      <div className="theory-card">
        <h3 className="section-subtitle">
          <BookOpen size={20} />
          <span>// FÓRMULAS_DE_INTEGRACIÓN_NUMÉRICA</span>
        </h3>

        <div className="formula-box">
          <h4 className="formula-title">// 1. REGLA_COMPUESTA_DEL_TRAPECIO:</h4>
          <MathBlock math="I \approx \frac{h}{2} \left[ f(x_0) + 2 \sum_{i=1}^{n-1} f(x_i) + f(x_n) \right] \quad \text{con } h = \frac{b-a}{n}" displayMode={true} />

          <h4 className="formula-title" style={{ marginTop: '1.5rem' }}>// 2. REGLA_DE_SIMPSON_1/3_(n PAR):</h4>
          <MathBlock math="I \approx \frac{h}{3} \left[ f(x_0) + 4 \sum_{i=\text{impar}} f(x_i) + 2 \sum_{j=\text{par}} f(x_j) + f(x_n) \right]" displayMode={true} />
        </div>
      </div>

      {/* CALCULADORA */}
      <div className="calculator-card">
        <h3 className="section-subtitle">
          <Calculator size={20} />
          <span>// SIMULADOR_ÁREA_BAJO_LA_CURVA</span>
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
              <span className="result-tag-label">📊 ÁREA INTEGRADA CALCULADA (I)</span>
              <span className="result-giant-value">I = {result.integralResult.toFixed(6)}</span>
            </div>
            <div className="result-metrics-pills">
              <div className="metric-pill">
                Paso (h): <strong>{result.h.toFixed(6)}</strong>
              </div>
              <div className="metric-pill">
                Error Estimado: <strong>{result.relErr.toFixed(4)}%</strong>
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
                <label htmlFor={funcId}>FUNCIÓN f(x):</label>
                <input
                  id={funcId}
                  type="text"
                  value={funcStr}
                  onChange={(e) => setFuncStr(e.target.value)}
                  placeholder="ej. 100 / (1 + x^2)"
                  required
                />
              </div>

              <div className="input-field">
                <label htmlFor={methodId}>REGLA NUMÉRICA:</label>
                <select id={methodId} value={method} onChange={(e) => setMethod(e.target.value)} className="select-input">
                  <option value="trapezoid">Regla del Trapecio (Cualquier n)</option>
                  <option value="simpson13">Regla de Simpson 1/3 (n Par)</option>
                  <option value="simpson38">Regla de Simpson 3/8 (n Múltiplo de 3)</option>
                </select>
              </div>

              <div className="input-row-3">
                <div className="input-field">
                  <label htmlFor={aValId}>LÍMITE_INF (a):</label>
                  <input
                    id={aValId}
                    type="number"
                    step="any"
                    value={aVal}
                    onChange={(e) => setAVal(e.target.value)}
                    required
                  />
                </div>

                <div className="input-field">
                  <label htmlFor={bValId}>LÍMITE_SUP (b):</label>
                  <input
                    id={bValId}
                    type="number"
                    step="any"
                    value={bVal}
                    onChange={(e) => setBVal(e.target.value)}
                    required
                  />
                </div>

                <div className="input-field">
                  <label htmlFor={nValId}>SUBINTERVALOS (n):</label>
                  <input
                    id={nValId}
                    type="number"
                    value={nVal}
                    onChange={(e) => setNVal(e.target.value)}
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
            <h4 className="pane-title">// ÁREA_SOMBREADA_E_INTERVALOS</h4>
            <div className="chart-canvas-wrapper">
              {getChartData() ? (
                <Line data={getChartData()} options={chartOptions} />
              ) : (
                <div className="chart-placeholder">
                  <p>// Ingresa la función para ver el área sombreada.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="calc-table-section">
          <IterationTable
            headers={tableHeaders}
            rows={tableRows}
            title="// NODOS_EVALUADOS_Y_PONDERACIONES"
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
            <p className="example-subtitle">Caso: Trabajo realizado por pistón hidráulico</p>
          </div>
          <button type="button" className="btn-accent" onClick={() => handleSelectPreset(presets[0])}>
            <Sparkles size={16} />
            <span>[SIMULAR ESTE CASO EN VIVO]</span>
          </button>
        </div>

        <div className="example-content">
          <p>
            **Planteamiento:** Calcular el trabajo total <MathBlock math="W = \int_{0}^{4} \frac{100}{1+x^2} dx" /> Joules realizado al desplazar un pistón con <MathBlock math="n = 6" /> por **Simpson 1/3**.
          </p>

          <ol className="step-by-step-list">
            <li>
              <strong>Paso 1: Aplicar la Regla de Simpson 1/3</strong>
              <MathBlock math="W = \frac{0.666667}{3} \left[ F(0) + 4(F(x_1)+F(x_3)+F(x_5)) + 2(F(x_2)+F(x_4)) + F(4) \right] = 131.655\text{ Joules}" displayMode={true} />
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
            <DesmosWidget initialExpression="y = 100 / (1 + x^2)" />
          </div>
        )}
      </div>
    </div>
  );
}
