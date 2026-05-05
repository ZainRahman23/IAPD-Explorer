import React from "react";
import { Link } from "react-router-dom";
import { Search, Shield } from "lucide-react";

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-brand">
          <div className="header-logo">
            <Shield size={18} />
          </div>
          <div>
            <div className="header-title">IAPD Explorer</div>
            <div className="header-subtitle">SEC Adviser Lookup</div>
          </div>
        </Link>
        <nav className="header-nav">
          <Link to="/">Search</Link>
          <Link to="/about">About</Link>
          <a
            href="https://adviserinfo.sec.gov"
            target="_blank"
            rel="noopener noreferrer"
          >
            SEC IAPD
          </a>
        </nav>
      </div>
    </header>
  );
}
