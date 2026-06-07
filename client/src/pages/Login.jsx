import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [activeTab, setActiveTab] = useState('login');
  const [error, setError] = useState('');
  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();

  // Login Form State
  const [loginData, setLoginData] = useState({ username: '', password: '' });

  // Register Form State
  const [registerData, setRegisterData] = useState({
    name: '', username: '', email: '', password: '', 
    phoneNumber: '', portfolioUrl: '', role: 'CUSTOMER'
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(loginData.username, loginData.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(registerData);
      // Auto-login after successful registration (or just switch tab)
      setActiveTab('login');
      setError('Registration successful! Please log in.');
      setTimeout(() => setError(''), 5000);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header" onClick={() => navigate('/')}>
          <i className="fa-solid fa-calendar-check auth-logo-icon"></i>
          <h1 className="auth-logo-text">CoordiEvent</h1>
          <p className="auth-subtitle">Welcome! Please enter your details.</p>
        </div>

        <div className="auth-card">
          <div className="auth-tabs">
            <button 
              className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
              onClick={() => { setActiveTab('login'); setError(''); }}
            >
              Sign In
            </button>
            <button 
              className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
              onClick={() => { setActiveTab('register'); setError(''); }}
            >
              Sign Up
            </button>
          </div>

          <div className="auth-body">
            {error && <div className="error-message">{error}</div>}

            {activeTab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="auth-form">
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input 
                    type="text" required className="form-input"
                    value={loginData.username}
                    onChange={e => setLoginData({...loginData, username: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input 
                    type="password" required className="form-input"
                    value={loginData.password}
                    onChange={e => setLoginData({...loginData, password: e.target.value})}
                  />
                </div>
                <button type="submit" className="btn-primary auth-submit-btn">Sign In</button>
              </form>
            )}

            {activeTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="auth-form">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input 
                    type="text" required className="form-input"
                    value={registerData.name}
                    onChange={e => setRegisterData({...registerData, name: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input 
                    type="text" required className="form-input"
                    value={registerData.username}
                    onChange={e => setRegisterData({...registerData, username: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input 
                    type="email" required className="form-input"
                    value={registerData.email}
                    onChange={e => setRegisterData({...registerData, email: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input 
                    type="password" required minLength="6" className="form-input"
                    value={registerData.password}
                    onChange={e => setRegisterData({...registerData, password: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input 
                    type="tel" className="form-input"
                    value={registerData.phoneNumber}
                    onChange={e => setRegisterData({...registerData, phoneNumber: e.target.value})}
                  />
                </div>
                
                {registerData.role === 'PROVIDER' && (
                  <div className="form-group">
                    <label className="form-label">Portfolio URL</label>
                    <input 
                      type="url" className="form-input" placeholder="https://..."
                      value={registerData.portfolioUrl}
                      onChange={e => setRegisterData({...registerData, portfolioUrl: e.target.value})}
                    />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">I am a...</label>
                  <div className="role-options">
                    <label className={`role-card ${registerData.role === 'CUSTOMER' ? 'active' : ''}`}>
                      <input 
                        type="radio" name="role" value="CUSTOMER" 
                        checked={registerData.role === 'CUSTOMER'}
                        onChange={() => setRegisterData({...registerData, role: 'CUSTOMER'})}
                      />
                      Customer
                    </label>
                    <label className={`role-card ${registerData.role === 'PROVIDER' ? 'active' : ''}`}>
                      <input 
                        type="radio" name="role" value="PROVIDER" 
                        checked={registerData.role === 'PROVIDER'}
                        onChange={() => setRegisterData({...registerData, role: 'PROVIDER'})}
                      />
                      Service Provider
                    </label>
                  </div>
                </div>

                <button type="submit" className="btn-primary auth-submit-btn">Create Account</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
