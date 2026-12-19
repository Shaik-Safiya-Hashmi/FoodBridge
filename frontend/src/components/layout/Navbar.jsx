
import { useState } from "react";
import { Leaf, Menu, X, ArrowUpRight } from "lucide-react";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <a href="/" className="navbar-logo" onClick={closeMenu}>
        <span className="logo-icon">
          <Leaf size={23} />
        </span>
        <span>Food<span className="logo-highlight">Bridge</span></span>
      </a>

      <button
        className="mobile-menu-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
        <a href="#home" onClick={closeMenu}>Home</a>
        <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
        <a href="#discover" onClick={closeMenu}>Discover Food</a>
        <a href="#about" onClick={closeMenu}>About Us</a>
      </nav>

      <div className="nav-actions">
        <a href="/login" className="login-link">Log in</a>
        <a href="/register" className="nav-cta">
          Get Started <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  );
}

export default Navbar;
