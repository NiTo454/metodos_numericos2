import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import NewtonRaphsonModule from './modules/NewtonRaphson/NewtonRaphsonModule';
import InterpolationModule from './modules/Interpolation/InterpolationModule';
import DifferentiationModule from './modules/Differentiation/DifferentiationModule';
import IntegrationModule from './modules/Integration/IntegrationModule';
import RungeKuttaModule from './modules/RungeKutta/RungeKuttaModule';
import { Award, ArrowUp, BookOpen, Layers } from 'lucide-react';

export default function App() {
  const [activeSection, setActiveSection] = useState('newton');
  const [theme, setTheme] = useState('light');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }

      const sections = ['newton', 'interpolation', 'differentiation', 'integration', 'rungekutta'];
      const scrollPosition = window.scrollY + 180;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-main-layout">
      {/* Formal Academic Header */}
      <Header 
        activeSection={activeSection} 
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Formal Academic Hero Banner */}
      <section className="hero-landing-banner">
        <div className="hero-content">
          <div className="hero-badge">
            <BookOpen size={16} />
            <span>UNIVERSIDAD TECNOLÓGICA DE LA ZONA METROPOLITANA DEL VALLE DE MÉXICO</span>
          </div>

          <h2 className="hero-title">
            Portal Web Interactivo de Métodos Numéricos Avanzados
          </h2>

          <p className="hero-description">
            Plataforma educativa para la exploración teórica, simulación numérica interactiva y análisis de casos prácticos resueltos paso a paso en los 5 módulos de la materia.
          </p>

          <div className="hero-tag-bar">
            <span className="hero-tag-item">Módulo 1: Newton-Raphson</span>
            <span className="hero-tag-item">Módulo 2: Interpolación</span>
            <span className="hero-tag-item">Módulo 3: Derivación Numérica</span>
            <span className="hero-tag-item">Módulo 4: Integración Numérica</span>
            <span className="hero-tag-item">Módulo 5: Runge-Kutta (RK4)</span>
          </div>
        </div>
      </section>

      <main className="single-page-container">
        {/* Section 1: Newton Raphson */}
        <section id="newton" className="scroll-section">
          <NewtonRaphsonModule />
        </section>

        {/* Section 2: Interpolación */}
        <section id="interpolation" className="scroll-section">
          <InterpolationModule />
        </section>

        {/* Section 3: Derivación */}
        <section id="differentiation" className="scroll-section">
          <DifferentiationModule />
        </section>

        {/* Section 4: Integración */}
        <section id="integration" className="scroll-section">
          <IntegrationModule />
        </section>

        {/* Section 5: Runge-Kutta */}
        <section id="rungekutta" className="scroll-section">
          <RungeKuttaModule />
        </section>
      </main>

      {/* Floating Back to Top Button */}
      {showScrollTop && (
        <button 
          type="button" 
          className="btn-scroll-top"
          onClick={scrollToTop}
          title="Volver arriba"
        >
          <ArrowUp size={20} />
        </button>
      )}

      <footer className="app-footer" style={{ background: '#0f172a', color: '#ffffff', padding: '2rem 1.5rem', marginTop: '3rem' }}>
        <div className="footer-content" style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div className="footer-info">
            <div className="footer-badge" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', color: '#60a5fa' }}>
              <Award size={16} />
              <span>Universidad Tecnológica de la Zona Metropolitana del Valle de México (UTVAM)</span>
            </div>
            <p className="footer-description" style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '0.3rem' }}>
              Proyecto Integrador de Métodos Numéricos Avanzados.
            </p>
          </div>
          <div className="footer-credits" style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            <span>Desarrollado con React 19, Vite, KaTeX & Chart.js</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
