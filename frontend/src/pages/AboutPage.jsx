import React from "react";

const DATA_POINTS_LIST = [
  "Registration Status: Is the firm legally registered?",
  "Firm Name & CRD: Unique identifier for cross-referencing",
  "Assets Under Management: Total and discretionary AUM",
  "Number of Client Accounts: Client capacity indicator",
  "Compensation Methods: Fee-only vs. commission-based",
  "Disciplinary History: Legal and regulatory disclosures",
  "Years in Business: Track record length",
  "Types of Clients: Who they typically serve",
  "Advisory Services Offered: What they actually do",
  "Custody of Client Assets: Who holds your money",
  "Number of Employees: Firm size and capacity",
  "Performance-Based Fees: Potential risk incentives",
  "Other Business Activities: Potential conflicts of interest",
  "Office Location: Physical presence verification",
  "Firm Website: Online presence and transparency",
];

export default function AboutPage() {
  return (
    <div className="about-page">
      <h1>About IAPD Explorer</h1>

      <p>
        IAPD Explorer makes it easier to research investment advisers using
        the SEC's publicly available data. The SEC requires all registered
        investment advisers to file Form ADV, which contains hundreds of data
        points about how they operate. The problem is that the official
        interface doesn't surface the most important information clearly.
      </p>

      <p>
        This tool identifies the 15 data points that matter most for investor
        due diligence and presents them in a clean, understandable format,
        with plain-language explanations of why each one matters.
      </p>

      <h2>Key Data Points</h2>
      <p>
        These are the data points we surface for every firm, chosen because
        they have the most direct impact on an investor's decision-making:
      </p>
      <ul className="data-point-list">
        {DATA_POINTS_LIST.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>

      <h2>Data Source</h2>
      <p>
        All data comes from the SEC's Investment Adviser Public Disclosure
        (IAPD) system at{" "}
        <a
          href="https://adviserinfo.sec.gov"
          target="_blank"
          rel="noopener noreferrer"
        >
          adviserinfo.sec.gov
        </a>
        . This data is updated daily between 5:00 AM and 7:30 AM EST. IAPD
        Explorer is not affiliated with the SEC or FINRA.
      </p>

      <h2>Disclaimer</h2>
      <p>
        This tool is for educational and informational purposes only. It is
        not investment advice. Always verify information directly with the SEC
        and consult a qualified financial professional before making
        investment decisions.
      </p>
    </div>
  );
}
