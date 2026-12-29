function HomePage({ setCurrentPage }) {
  return (
    <header className="hero">
      <div className="hero-content">
        <p className="greeting">Hi, my name is</p>
        <h2 className="hero-title">William Pudupakkam.</h2>
        <p className="hero-description">
          Fourth year Mathematical Physics major at the University of Waterloo.
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setCurrentPage('projects')}
        >
          Check out my work
        </button>
      </div>
    </header>
  );
}

export default HomePage;