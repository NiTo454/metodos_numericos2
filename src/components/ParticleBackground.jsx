import React, { useEffect, useRef } from 'react';

export default function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Floating tech & math snippets
    const snippets = [
      'f(x) = x^3 - 2x - 5',
      'x_{n+1} = x_n - f/f\'',
      'P_n(x) = ∑ y_i L_i(x)',
      'k_1 = f(x_i, y_i)',
      '∫ a..b f(x) dx',
      'RK4_ORDER_4',
      'NEWTON_RAPHSON',
      'SIMPSON_1/3',
      'f\'(x) = [f(x+h)-f(x-h)]/2h',
      'e^{iπ} + 1 = 0',
      'math.compile()',
      'error_relative < tol'
    ];

    const particles = Array.from({ length: 35 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 1,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      text: snippets[Math.floor(Math.random() * snippets.length)],
      opacity: Math.random() * 0.35 + 0.1,
      fontSize: Math.floor(Math.random() * 4) + 11
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw subtle glowing grid
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.03)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw floating code/math particles
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < -100) p.x = width + 100;
        if (p.x > width + 100) p.x = -100;
        if (p.y < -50) p.y = height + 50;
        if (p.y > height + 50) p.y = -50;

        ctx.font = `${p.fontSize}px "Fira Code", monospace`;
        ctx.fillStyle = `rgba(244, 63, 94, ${p.opacity})`;
        ctx.fillText(p.text, p.x, p.y);

        // Glowing node dots
        ctx.beginPath();
        ctx.arc(p.x - 6, p.y - 4, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(217, 70, 239, ${p.opacity * 1.5})`;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="tech-particles-canvas" />;
}
