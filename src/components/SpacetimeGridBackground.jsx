import { useEffect, useRef } from 'react';

function SpacetimeGridBackground() {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const dirtyRef = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resizeCanvas = () => {
      dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = document.documentElement.scrollHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirtyRef.current = true;
    };

    const handlePointerMove = (event) => {
      pointerRef.current = {
        x: event.clientX,
        y: event.clientY + window.scrollY,
        active: true,
      };
      dirtyRef.current = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current = { x: -9999, y: -9999, active: false };
      dirtyRef.current = true;
    };

    const drawGrid = () => {
      context.clearRect(0, 0, width, height);

      const backgroundGradient = context.createLinearGradient(0, 0, 0, height);
      backgroundGradient.addColorStop(0, 'rgba(8, 15, 30, 0.12)');
      backgroundGradient.addColorStop(1, 'rgba(8, 15, 30, 0.4)');
      context.fillStyle = backgroundGradient;
      context.fillRect(0, 0, width, height);

      const spacing = Math.max(44, Math.min(72, width * 0.05));
      const influenceRadius = 220;
      const maxDisplacement = 26;
      const { x: pointerX, y: pointerY, active } = pointerRef.current;

      context.strokeStyle = 'rgba(125, 211, 252, 0.16)';
      context.lineWidth = 1;

      for (let x = 0; x <= width + spacing; x += spacing) {
        context.beginPath();
        for (let y = 0; y <= height + spacing; y += spacing / 2) {
          let warpedX = x;
          let warpedY = y;
          if (active) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const distance = Math.hypot(dx, dy);
            if (distance < influenceRadius && distance > 0.001) {
              const strength = 1 - distance / influenceRadius;
              const pull = strength * strength * maxDisplacement;
              warpedX += (dx / distance) * pull;
              warpedY += (dy / distance) * pull;
            }
          }
          if (y === 0) context.moveTo(warpedX, warpedY);
          else context.lineTo(warpedX, warpedY);
        }
        context.stroke();
      }

      for (let y = 0; y <= height + spacing; y += spacing) {
        context.beginPath();
        for (let x = 0; x <= width + spacing; x += spacing / 2) {
          let warpedX = x;
          let warpedY = y;
          if (active) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const distance = Math.hypot(dx, dy);
            if (distance < influenceRadius && distance > 0.001) {
              const strength = 1 - distance / influenceRadius;
              const pull = strength * strength * maxDisplacement;
              warpedX += (dx / distance) * pull;
              warpedY += (dy / distance) * pull;
            }
          }
          if (x === 0) context.moveTo(warpedX, warpedY);
          else context.lineTo(warpedX, warpedY);
        }
        context.stroke();
      }

      if (active) {
        const glow = context.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 180);
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
        glow.addColorStop(0.45, 'rgba(56, 189, 248, 0.08)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        context.fillStyle = glow;
        context.beginPath();
        context.arc(pointerX, pointerY, 180, 0, Math.PI * 2);
        context.fill();
      }
    };

    const animate = () => {
      if (dirtyRef.current) {
        drawGrid();
        dirtyRef.current = false;
      }
      animationFrameId = window.requestAnimationFrame(animate);
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeCanvas();
    animate();
    resizeObserver.observe(document.body);
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', handlePointerMove);
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="galton-board-background" aria-hidden="true">
      <canvas ref={canvasRef} className="galton-board-canvas" />
    </div>
  );
}

export default SpacetimeGridBackground;