import React from "react";
import SearchBar from "../components/SearchBar";

export default function HomePage() {
  return (
    <div>
      <section className="hero">
        <h1>
          Research Investment Advisers
          <br />
          Before You Invest
        </h1>
        <p>
          Search the SEC's Investment Adviser Public Disclosure database and see
          the data points that matter most, with clear explanations of why
          each one is important for your due diligence.
        </p>
        <SearchBar />
      </section>

      <section className="home-info">
        <div className="home-info-block">
          <h2>What is IAPD?</h2>
          <p>
            The Investment Adviser Public Disclosure (IAPD) system is maintained by
            the SEC and FINRA. It contains registration data, disciplinary history,
            and Form ADV filings for every investment adviser firm and representative
            in the United States. This tool makes that data easier to search and read.
          </p>
        </div>
        <div className="home-info-block">
          <h2>What can you look up?</h2>
          <p>
            Search by firm name or CRD number to see registration status, disciplinary
            disclosures, office locations, regulatory jurisdictions, and brochure
            availability. Each data point includes an explanation of why it matters
            for evaluating an adviser.
          </p>
        </div>
      </section>
    </div>
  );
}
