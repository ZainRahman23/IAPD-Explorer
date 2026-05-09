"use client";

import Link from "next/link";
import { Shield } from "lucide-react";

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="header-brand">
          <div className="header-logo">
            <Shield size={18} />
          </div>
          <div>
            <div className="header-title">IAPD Explorer</div>
            <div className="header-subtitle">SEC Adviser Lookup</div>
          </div>
        </Link>
        <nav className="header-nav">
          <Link href="/">Search</Link>
          <Link href="/about">About</Link>
          <a href="https://adviserinfo.sec.gov" target="_blank" rel="noopener noreferrer">
            SEC IAPD
          </a>
        </nav>
      </div>
    </header>
  );
}
