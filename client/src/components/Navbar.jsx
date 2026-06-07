import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <i className="fa-solid fa-calendar-check brand-icon"></i>
          <span>CoordiEvent</span>
        </Link>
        <nav className="navbar-nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/services" className="nav-link">Services</Link>
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <button onClick={handleLogout} className="btn-logout">Logout ({user.username})</button>
            </>
          ) : (
            <Link to="/login" className="btn-login">Sign In / Register</Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
