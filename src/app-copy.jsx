import { useState } from 'react';
import './App.css';

import SpacetimeGridBackground from './components/SpacetimeGridBackground';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ProjectsPage from './pages/ProjectsPage';
import ContactPage from './pages/ContactPage';

function App() {
  const [currentPage, setCurrentPage] = useState('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'projects':
        return <ProjectsPage />;
      case 'contact':
        return <ContactPage />;
      case 'home':
      default:
        return <HomePage setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="app-shell galton-page-shell">
      <SpacetimeGridBackground />
      <div className="app-container">
        <Navbar setCurrentPage={setCurrentPage} />
        {renderPage()}
      </div>
    </div>
  );
}

export default App;