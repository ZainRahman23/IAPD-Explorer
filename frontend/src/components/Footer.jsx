import React from "react";

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        IAPD Explorer, built for investor due diligence.
        <br />
        Data sourced from the{" "}
        <a
          href="https://adviserinfo.sec.gov"
          target="_blank"
          rel="noopener noreferrer"
        >
          SEC Investment Adviser Public Disclosure
        </a>{" "}
        system. Not affiliated with the SEC.
      </p>
    </footer>
  );
}
