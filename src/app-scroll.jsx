import { useEffect, useRef } from 'react';
import './App.css';

import npeImage from './assets/npePPC.png'; 
import sgImage from './assets/sternG.png';
import pitchImage from './assets/pitchCor.png';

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
      dirtyRef.current = true;  // ← fix 4
    };

    const handlePointerMove = (event) => {
      pointerRef.current = {
        x: event.clientX,
        y: event.clientY + window.scrollY,
        active: true,
      };
      dirtyRef.current = true;  // ← fix 3
    };

    const handlePointerLeave = () => {
      pointerRef.current = { x: -9999, y: -9999, active: false };
      dirtyRef.current = true;  // ← fix 3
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
              warpedX += (dx / distance) * pull;  // ← fix 1
              warpedY += (dy / distance) * pull;  // ← fix 1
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
              warpedX += (dx / distance) * pull;  // ← fix 1
              warpedY += (dy / distance) * pull;  // ← fix 1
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
      if (dirtyRef.current) {   // ← fix 3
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
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);  // ← fix 2

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave);  // ← fix 2
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="galton-board-background" aria-hidden="true">
      <canvas ref={canvasRef} className="galton-board-canvas" />
    </div>
  );
}

function App() {

  const projects = [
    { 
      id: 1, 
      title: 'Three-Body Problem NPE', 
      desc: <> 
              Applied Neural Posterior Estimation (NPE) to the chaotic three-body problem. Includes full research paper and codebase co-authored with my friend <a href="https://taric.me" target="_blank" rel="noopener noreferrer" style={{textDecoration: 'underline'}}>Taric Somani</a>
            </>,
      link: 'https://github.com/7ar1c/three_body_npe/blob/main/final_results/Neural%20Posterior%20Estimation%20Chaotic%20Three%20Body%20Problem.pdf',
      linkLabel: 'View Paper & Repo',
      image: npeImage
    },
    { 
      id: 2, 
      title: 'Stern-Gerlach Simulation', 
      desc: 'A Jupyter Notebook simulation exploring the foundational Stern-Gerlach quantum mechanics experiment.',
      link: 'https://github.com/willpudupakkam/python-playground/blob/main/Physics/stern-gerlach.ipynb',
      linkLabel: 'View Notebook',
      image: sgImage
    },
    { 
      id: 3, 
      title: 'Pitch Correction Software', 
      desc: 'An audio processing tool that ingests an audio file and allows users to selectively pitch-correct any chosen segment.',
      link: 'https://github.com/willpudupakkam/python-playground/tree/main/Pitch-correction',
      linkLabel: 'View Source',
      image: pitchImage
    },
  ];

  return (
    <>
      <div className="app-shell galton-page-shell">
        <SpacetimeGridBackground />
        <div className="app-container">
          {/* Navigation */}
          <nav className="navbar">
            <h1 className="logo">willpudupakkam.com</h1>
            <ul className="nav-links">
              <li><a href="#about">About</a></li>
              <li><a href="#projects">Projects</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>

          {/* Hero Section */}
          <header className="hero" id="about">
            <div className="hero-content">
              <p className="greeting">Hi, my name is</p>
              <h2 className="hero-title">William Pudupakkam.</h2>
              <p className="hero-description">
                Fourth year Mathematical Physics major at the University of Waterloo.
              </p>
              <a href="#projects" className="btn-primary">Check out my work</a>
            </div>
          </header>

          {/* Projects Section */}
          <section id="projects" className="projects-section">
            <h3 className="section-title">Some Things I've Built</h3>
            <div className="projects-grid">
              {projects.map((project) => (
                <div key={project.id} className="project-card">
                  
                  {/* 3. Replace the placeholder div with an image container */}
                  <div className="project-image-container">
                    <img src={project.image} alt={`Screenshot of ${project.title}`} />
                  </div>

                  <div className="project-info">
                    <h4>{project.title}</h4>
                    <p>{project.desc}</p>
                    <div className="project-links">
                      <a href={project.link} target="_blank" rel="noopener noreferrer">
                        {project.linkLabel}
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer id="contact" className="footer">
            <div className="footer-content">
              <h2>Get In Touch</h2>
              <p>My inbox is always open. Whether you have a question or just want to say hi, I'll try my best to get back to you!</p>
              <a href="mailto:wmpudupa@uwaterloo.ca" className="btn-outline">Say Hello</a>
            </div>
            {/* <p className="copyright">© {new Date().getFullYear()} Designed & Built by William Pudupakkam</p> */}
          </footer>
        </div>
      </div>
    </>
  );
}

export default App;