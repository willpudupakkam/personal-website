import { useEffect, useRef } from 'react';
import './App.css';

import npeImage from './assets/npePPC.png'; 
import sgImage from './assets/sternG.png';
import pitchImage from './assets/pitchCor.png';
import astroImage from './assets/astro.png';
import snolabImage from './assets/snolab.png';
import clinicImage from './assets/orhc.png';

const experiences = [
  {
    title: 'Astrophysics Research',
    description: 'Why do galaxies lose gas when two galaxy clusters merge? I spent the summer of 2026 investigating that question at the University of Waterloo, supervised by Dr. James Taylor, Dr. Liza Sazonova, and Dr. Roan Haggar. Using Python, I compared 21 simulated mergers with similar clusters that weren’t merging. I looked at how gas density and ram pressure varied across each cluster to understand where galaxies might lose gas.',
    image: astroImage,
    alt: 'Heat map showing enhanced gas density along the merger axis of the Bullet system',
  },
  {
    title: 'Research at SNOLAB',
    description: 'At SNOLAB, I worked on SNO+, a neutrino experiment two kilometres underground in Sudbury. My project focused on how efficiently the detector picked up neutrons. I wrote Python and ROOT scripts to estimate how many neutrons an americium-beryllium calibration source emitted each second. By separating neutron signals from background events, I could then estimate what fraction of those neutrons the detector recorded.',
    image: snolabImage,
    alt: 'William wearing a hard hat and safety glasses beside equipment at SNOLAB',
  },
  {
    title: 'Oak Ridges Heart Clinic',
    description: 'I split my time at Oak Ridges Heart Clinic between developing software and working directly with patients. I contributed to the development of the clinic\'s patient portal and mobile app using Flask, React, React Native and Expo. Behind the scenes, I used Python and SQL to automate updates to patient records. On the clinical side, I performed ECGs, fitted patients with Holter monitors and assisted with cardiac stress tests.',
    image: clinicImage,
    alt: 'Oak Ridges Heart Clinic patient portal showing the nutrition tracker',
  },
];

function ExperienceImage({ image, alt }) {
  const viewer = useRef(null);

  return (
    <div className="experience-media">
      <button
        type="button"
        className="experience-preview"
        aria-label={`Enlarge image: ${alt}`}
        aria-haspopup="dialog"
        onClick={() => viewer.current.showModal()}
      >
        <img src={image} alt={alt} />
      </button>
      <dialog
        ref={viewer}
        className="image-viewer"
        aria-label="Enlarged image"
        onClick={(event) => {
          if (event.target === event.currentTarget) viewer.current.close();
        }}
      >
        <button type="button" aria-label="Close image" onClick={() => viewer.current.close()}>×</button>
        <img src={image} alt={alt} />
      </dialog>
    </div>
  );
}

function GaltonBoardBackground({ containerRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) {
      return undefined;
    }

    const context = canvas.getContext('2d', { willReadFrequently: false });
    if (!context) {
      return undefined;
    }

    let animationFrameId = 0;
    let lastTimestamp = 0;
    let lastSpawnTime = 0;

    const balls = [];
    let pegs = [];
    // Spatial grid: maps "col,row" cell key -> array of pegs in that cell
    let pegGrid = {};
    let gridCellSize = 0;
    let boardWidth = 0;
    let boardHeight = 0;
    let pegRadius = 0;
    let ballRadius = 0;
    let leftWall = 0;
    let rightWall = 0;
    let rows = 0;
    let rowSpacing = 0;
    let columnSpacing = 0;

    // Pre-built gradient, rebuilt only on resize — not every frame
    let backgroundGradient = null;

    const gravity = 5000;
    const pegBounce = 0;
    const wallBounce = 0.76;
    const spawnInterval = 3000;
    const maxBalls = 30;
    const verticalPegSpacingScale = 0.9;
    const pegRadiusScale = 0.8;

    // --- Spatial grid helpers ---
    const gridKey = (col, row) => `${col},${row}`;

    const buildPegGrid = () => {
      pegGrid = {};
      for (let i = 0; i < pegs.length; i += 1) {
        const peg = pegs[i];
        const col = Math.floor(peg.x / gridCellSize);
        const row = Math.floor(peg.y / gridCellSize);
        const key = gridKey(col, row);
        if (!pegGrid[key]) pegGrid[key] = [];
        pegGrid[key].push(peg);
      }
    };

    // Returns only the pegs in the 3x3 neighbourhood around a ball
    const nearbyPegs = (ball) => {
      const col = Math.floor(ball.x / gridCellSize);
      const row = Math.floor(ball.y / gridCellSize);
      const result = [];
      for (let dc = -1; dc <= 1; dc += 1) {
        for (let dr = -1; dr <= 1; dr += 1) {
          const bucket = pegGrid[gridKey(col + dc, row + dr)];
          if (bucket) {
            for (let k = 0; k < bucket.length; k += 1) result.push(bucket[k]);
          }
        }
      }
      return result;
    };

    const resizeBoard = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = container.clientWidth;
      const height = container.scrollHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      boardWidth = width;
      boardHeight = height;
      pegRadius = 20 * pegRadiusScale;
      ballRadius = 25;
      const baseRowSpacing = 82 //Math.max(72, Math.min(110, height * 0.06));
      rowSpacing = baseRowSpacing * verticalPegSpacingScale;
      const baseSpacing = Math.max(78, Math.min(120, width * 0.09));
      const binCount = Math.max(12, Math.floor(width / baseSpacing));
      columnSpacing = width / binCount;
      leftWall = -columnSpacing;
      rightWall = width + columnSpacing;
      rows = Math.max(24, Math.ceil(height / rowSpacing) + 1);
      const columns = Math.max(16, Math.floor((rightWall - leftWall) / columnSpacing));
      const startY = rowSpacing * 0.35;

      // Cell size covers one peg's collision diameter with some margin
      gridCellSize = (pegRadius + ballRadius) * 2.5;

      pegs = [];
      for (let row = 0; row < rows; row += 1) {
        const y = startY + row * rowSpacing;
        const offset = row % 2 === 0 ? 0 : columnSpacing / 2;
        for (let column = 0; column <= columns; column += 1) {
          const x = leftWall + offset + column * columnSpacing;
          if (x > -columnSpacing && x < width + columnSpacing && y < height + rowSpacing) {
            pegs.push({ x, y, radius: pegRadius });
          }
        }
      }

      buildPegGrid();

      // Rebuild gradient once on resize rather than every frame
      backgroundGradient = context.createLinearGradient(0, 0, 0, boardHeight);
      backgroundGradient.addColorStop(0, 'rgba(8, 15, 30, 0.1)');
      backgroundGradient.addColorStop(1, 'rgba(8, 15, 30, 0.58)');
    };

    const spawnBall = () => {
      if (balls.length >= maxBalls || boardWidth === 0) {
        return;
      }
      balls.push({
        x: boardWidth / 2 + (Math.random() - 0.5) * 10,
        y: 48,
        vx: (Math.random() - 0.5) * 18,
        vy: 0,
        radius: ballRadius,
        settled: false,
      });
    };

    const resolveBallPegCollision = (ball, peg) => {
      const dx = ball.x - peg.x;
      const dy = ball.y - peg.y;
      // Use squared distance to avoid a sqrt until we know there's a collision
      const distSq = dx * dx + dy * dy;
      const minDistance = ball.radius + peg.radius;
      if (distSq === 0 || distSq >= minDistance * minDistance) {
        return;
      }
      const distance = Math.sqrt(distSq);
      const nx = dx / distance;
      const ny = dy / distance;
      const overlap = minDistance - distance;
      ball.x += nx * overlap;
      ball.y += ny * overlap;
      const velocityAlongNormal = ball.vx * nx + ball.vy * ny;
      if (velocityAlongNormal < 0) {
        ball.vx -= (1 + pegBounce) * velocityAlongNormal * nx;
        ball.vy -= (1 + pegBounce) * velocityAlongNormal * ny;
      }
      ball.vx += (Math.random() - 0.5) * 10;
    };

    const updateBall = (ball, deltaSeconds) => {
      // Early-out: skip all physics for settled balls
      if (ball.settled) return;

      ball.vy += gravity * deltaSeconds;
      ball.x += ball.vx * deltaSeconds;
      ball.y += ball.vy * deltaSeconds;

      if (ball.x - ball.radius < 0) {
        ball.x = ball.radius;
        ball.vx = Math.abs(ball.vx) * wallBounce;
      } else if (ball.x + ball.radius > boardWidth) {
        ball.x = boardWidth - ball.radius;
        ball.vx = -Math.abs(ball.vx) * wallBounce;
      }

      // Only test the ~9 nearby grid cells instead of all pegs
      const candidates = nearbyPegs(ball);
      for (let i = 0; i < candidates.length; i += 1) {
        resolveBallPegCollision(ball, candidates[i]);
      }

      if (ball.y - ball.radius > boardHeight + 120) {
        ball.settled = true;
      }
    };

    const drawBoard = () => {
      context.clearRect(0, 0, boardWidth, boardHeight);

      context.fillStyle = backgroundGradient;
      context.fillRect(0, 0, boardWidth, boardHeight);

      // Draw all pegs in a single path — one fill call instead of N
      context.fillStyle = 'rgba(148, 163, 184, 0.09)';
      context.beginPath();
      for (let i = 0; i < pegs.length; i += 1) {
        const peg = pegs[i];
        context.moveTo(peg.x + peg.radius, peg.y);
        context.arc(peg.x, peg.y, peg.radius, 0, Math.PI * 2);
      }
      context.fill();

      // Draw all balls in a single path too
      context.fillStyle = 'rgba(56, 189, 248, 0.475)';
      context.beginPath();
      for (let i = 0; i < balls.length; i += 1) {
        const ball = balls[i];
        context.moveTo(ball.x + ball.radius, ball.y);
        context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      }
      context.fill();
    };

    const animate = (timestamp) => {
      if (!lastTimestamp) {
        lastTimestamp = timestamp;
        lastSpawnTime = timestamp - spawnInterval;
      }

      const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.02);
      lastTimestamp = timestamp;

      if (timestamp - lastSpawnTime >= spawnInterval) {
        spawnBall();
        lastSpawnTime = timestamp;
      }

      for (let index = balls.length - 1; index >= 0; index -= 1) {
        updateBall(balls[index], deltaSeconds);
        if (balls[index].settled) {
          balls.splice(index, 1);
        }
      }

      drawBoard();
      animationFrameId = window.requestAnimationFrame(animate);
    };

    const resizeObserver = new ResizeObserver(() => {
      resizeBoard();
    });

    resizeBoard();
    spawnBall();
    animationFrameId = window.requestAnimationFrame(animate);
    resizeObserver.observe(container);
    window.addEventListener('resize', resizeBoard);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', resizeBoard);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [containerRef]);

  return (
    <div className="galton-board-background" aria-hidden="true">
      <canvas ref={canvasRef} className="galton-board-canvas" />
    </div>
  );
}

function App() {
  const shellRef = useRef(null);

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
      <div className="app-shell galton-page-shell" ref={shellRef}>
        <GaltonBoardBackground containerRef={shellRef} />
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
          <header className="hero">
            <div className="hero-content">
              <p className="greeting">Hi, my name is</p>
              <h2 className="hero-title">William Pudupakkam.</h2>
              <p className="hero-description">
                Fourth year Mathematical Physics major at the University of Waterloo.
              </p>
              <a href="#about" className="btn-primary">Learn about me</a>
            </div>
          </header>

          <section id="about" className="about-section">
            <h3 className="section-title">About Me</h3>
            <div className="about-intro">
              <p>
                I'm a final year Honours Mathematical Physics student at the University of Waterloo, graduating in April 2027.
                I enjoy using mathematics and programming to understand physical systems, solve practical problems and develop computational tools.
                My technical interests include numerical modelling, mathematical optimization, scientific computing and signal processing.
                I'm particularly interested in applications of these methods to energy systems, medical technology and engineering.
              </p>
              <p>I'm currently seeking full-time opportunities beginning in May 2027.</p>
            </div>
            <div className="experiences">
              {experiences.map(({ title, description, image, alt }) => (
                <article className="experience" key={title}>
                  <div>
                    <h4>{title}</h4>
                    <p>{description}</p>
                  </div>
                  <ExperienceImage image={image} alt={alt} />
                </article>
              ))}
            </div>
          </section>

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
