function Navbar({ setCurrentPage }) {
  return (
    <nav className="navbar">
      <h1 className="logo">willpudupakkam.com</h1>
      <ul className="nav-links">
        <li>
          <button type="button" className="nav-button" onClick={() => setCurrentPage('home')}>
            About
          </button>
        </li>
        <li>
          <button type="button" className="nav-button" onClick={() => setCurrentPage('projects')}>
            Projects
          </button>
        </li>
        <li>
          <button type="button" className="nav-button" onClick={() => setCurrentPage('contact')}>
            Contact
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;