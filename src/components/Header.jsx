import React, { useState } from 'react';
import { 
  Target, 
  TrendingUp, 
  Variable, 
  BarChart3, 
  Activity, 
  Sun, 
  Moon,
  Menu,
  X
} from 'lucide-react';

export default function Header({ activeSection, theme, toggleTheme }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'newton', label: '1. Newton-Raphson', icon: Target },
    { id: 'interpolation', label: '2. Interpolación', icon: TrendingUp },
    { id: 'differentiation', label: '3. Derivación Numérica', icon: Variable },
    { id: 'integration', label: '4. Integración Numérica', icon: BarChart3 },
    { id: 'rungekutta', label: '5. Runge-Kutta (RK4)', icon: Activity }
  ];

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -110;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <header className="app-header-sticky">
      <div className="header-top-banner">
        <div className="utvam-brand-section">
          <div className="utvam-badge-logo">UTVAM</div>
          <div className="brand-text">
            <h1 className="main-portal-title">Métodos Numéricos Avanzados</h1>
            <p className="sub-portal-title">Universidad Tecnológica de la Zona Metropolitana del Valle de México</p>
          </div>
        </div>

        <div className="header-actions">
          <button 
            type="button" 
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={`Cambiar tema ${theme === 'dark' ? 'claro' : 'oscuro'}`}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span className="hide-mobile">{theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <nav className={`header-nav-tabs ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-tab-item ${isActive ? 'active' : ''}`}
              onClick={() => scrollToSection(item.id)}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
