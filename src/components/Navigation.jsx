import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import './Navigation.css';

const Navigation = () => {
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navItems = [
        { path: '/', label: 'Főoldal', icon: '🏠' },
        { path: '/evaluation', label: 'Értékelés', icon: '📋' },
        { path: '/documents', label: 'Dokumentumok', icon: '📁' },
        { path: '/reports', label: 'Jelentések', icon: '📊' }
    ];

    const isActive = (path) => {
        return location.pathname === path;
    };

    return (
        <nav className="navigation">
            <div className="nav-container container">
                <div className="nav-brand">
                    <div className="brand-icon">✓</div>
                    <h1 className="brand-title">Külső Értékelés</h1>
                </div>

                {/* Mobile menu button */}
                <button
                    className="nav-toggle"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle menu"
                >
                    <span className={`hamburger ${isMenuOpen ? 'open' : ''}`}>
                        <span></span>
                        <span></span>
                        <span></span>
                    </span>
                </button>

                {/* Navigation links */}
                <ul className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
                    {navItems.map((item) => (
                        <li key={item.path}>
                            <Link
                                to={item.path}
                                className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span className="nav-label">{item.label}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
};

export default Navigation;
