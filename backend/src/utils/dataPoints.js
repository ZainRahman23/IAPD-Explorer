/**
 * The 15 key data points that matter most to investors researching a firm.
 * Each has an explanation of WHY it matters for due diligence.
 *
 * These are extracted from the SEC's Form ADV data, which all registered
 * investment advisers must file publicly.
 */

export const KEY_DATA_POINTS = [
  {
    id: "registration_status",
    label: "Registration Status",
    category: "basics",
    icon: "Shield",
    importance: "critical",
    description:
      "Confirms the firm is legally registered with the SEC or state regulators. An unregistered adviser is a major red flag, they may be operating illegally.",
    extract: (data) => ({
      value: data?.firmType || data?.Rgstn?.FirmType || "Unknown",
      detail: data?.Rgstn?.St || null,
    }),
  },
  {
    id: "firm_name",
    label: "Firm Name & CRD",
    category: "basics",
    icon: "Building2",
    importance: "info",
    description:
      "The CRD (Central Registration Depository) number is a unique ID assigned by FINRA. Use it to look up the firm across multiple regulatory databases.",
    extract: (data) => ({
      value: data?.BusNm || data?.firmName || "N/A",
      detail: `CRD #${data?.FirmCrdNb || data?.crdNumber || "N/A"}`,
    }),
  },
  {
    id: "aum",
    label: "Assets Under Management",
    category: "size",
    icon: "DollarSign",
    importance: "high",
    description:
      "Total dollar amount the firm manages. Larger AUM may indicate established credibility, but very large firms may provide less personalized service. Discretionary AUM means the firm makes investment decisions without needing your approval each time.",
    extract: (data) => {
      const total = data?.FormInfo?.Part1A?.Item5?.Q5F2C;
      const discretionary = data?.FormInfo?.Part1A?.Item5?.Q5F2A;
      return {
        value: total ? formatCurrency(total) : "Not reported",
        detail: discretionary ? `${formatCurrency(discretionary)} discretionary` : null,
      };
    },
  },
  {
    id: "num_accounts",
    label: "Number of Client Accounts",
    category: "size",
    icon: "Users",
    importance: "high",
    description:
      "How many client accounts the firm manages. A very high number relative to staff may mean less individual attention. Compare this with the number of employees to gauge capacity.",
    extract: (data) => ({
      value: data?.FormInfo?.Part1A?.Item5?.Q5D || "Not reported",
      detail: null,
    }),
  },
  {
    id: "compensation",
    label: "How the Firm Gets Paid",
    category: "fees",
    icon: "Receipt",
    importance: "critical",
    description:
      "Understanding compensation is crucial. Fee-only advisers (percentage of AUM or fixed fees) generally have fewer conflicts of interest than commission-based advisers who earn money when you buy/sell products.",
    extract: (data) => {
      const comp = data?.FormInfo?.Part1A?.Item5?.Q5E;
      if (!comp) return { value: "Not reported", detail: null };
      const methods = [];
      if (comp.includes("A")) methods.push("% of AUM");
      if (comp.includes("B")) methods.push("Hourly fees");
      if (comp.includes("C")) methods.push("Fixed fees");
      if (comp.includes("D")) methods.push("Commissions");
      if (comp.includes("E")) methods.push("Performance-based fees");
      return {
        value: methods.length > 0 ? methods.join(", ") : "See Form ADV",
        detail: null,
      };
    },
  },
  {
    id: "disciplinary",
    label: "Disciplinary History",
    category: "risk",
    icon: "AlertTriangle",
    importance: "critical",
    description:
      "The single most important data point. Indicates whether the firm or its employees have been involved in legal, regulatory, or disciplinary events. Even one disclosure warrants careful review, it could be a minor technical violation or a serious fraud.",
    extract: (data) => {
      const hasDRP = data?.FormInfo?.Part1A?.Item11;
      return {
        value: hasDRP ? "Disclosures found: review carefully" : "No disclosures reported",
        detail: null,
        alert: !!hasDRP,
      };
    },
  },
  {
    id: "years_in_business",
    label: "Years in Business",
    category: "basics",
    icon: "Calendar",
    importance: "medium",
    description:
      "How long the firm has been registered. Longer track records provide more data for evaluation, though new firms aren't inherently worse. Be cautious with firms less than 2 years old, they have limited public history.",
    extract: (data) => {
      const regDate = data?.Rgstn?.DtSECEffctv || data?.Rgstn?.DtSt;
      if (!regDate) return { value: "Unknown", detail: null };
      const years = Math.floor(
        (Date.now() - new Date(regDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000)
      );
      return {
        value: `${years} years`,
        detail: `Registered since ${new Date(regDate).getFullYear()}`,
      };
    },
  },
  {
    id: "client_types",
    label: "Types of Clients Served",
    category: "fit",
    icon: "UserCheck",
    importance: "medium",
    description:
      "Shows who the firm typically works with: individuals, high-net-worth clients, institutions, pension funds, etc. If you don't match the primary client type, you may not get the attention or expertise you need.",
    extract: (data) => {
      const clients = data?.FormInfo?.Part1A?.Item5?.Q5C;
      return {
        value: clients || "Not specified",
        detail: null,
      };
    },
  },
  {
    id: "services_offered",
    label: "Advisory Services Offered",
    category: "fit",
    icon: "Briefcase",
    importance: "medium",
    description:
      "What the firm actually does: financial planning, portfolio management, pension consulting, etc. Make sure their services match what you're looking for.",
    extract: (data) => {
      const services = data?.FormInfo?.Part1A?.Item5?.Q5G;
      return {
        value: services || "See Form ADV",
        detail: null,
      };
    },
  },
  {
    id: "custody",
    label: "Custody of Client Assets",
    category: "risk",
    icon: "Lock",
    importance: "high",
    description:
      "Whether the firm holds your money or a third-party custodian does. Third-party custody (like Schwab or Fidelity) is generally safer. If the adviser has direct custody, ensure they undergo an annual surprise audit.",
    extract: (data) => {
      const custody = data?.FormInfo?.Part1A?.Item9;
      return {
        value: custody ? "Has custody" : "No direct custody",
        detail: custody ? "Verify surprise audit compliance" : "Third-party custodian likely used",
      };
    },
  },
  {
    id: "num_employees",
    label: "Number of Employees",
    category: "size",
    icon: "UsersRound",
    importance: "medium",
    description:
      "The firm's staff size. Compare this with the number of client accounts to understand the adviser-to-client ratio. A solo adviser with 500 clients may have capacity constraints.",
    extract: (data) => ({
      value: data?.FormInfo?.Part1A?.Item5?.Q5A || "Not reported",
      detail: null,
    }),
  },
  {
    id: "performance_fees",
    label: "Performance-Based Fees",
    category: "fees",
    icon: "TrendingUp",
    importance: "high",
    description:
      "Whether the firm charges fees based on investment performance. While this aligns the adviser's interests with yours in theory, it can also incentivize risky investments to chase returns.",
    extract: (data) => {
      const perfFees = data?.FormInfo?.Part1A?.Item6;
      return {
        value: perfFees ? "Yes, charges performance fees" : "No performance-based fees",
        detail: perfFees
          ? "Review the fee structure carefully"
          : "Fees not tied to investment performance",
      };
    },
  },
  {
    id: "other_business",
    label: "Other Business Activities",
    category: "risk",
    icon: "GitBranch",
    importance: "medium",
    description:
      "Whether the firm or its officers engage in other business activities like insurance sales, real estate, or banking. Multiple activities create potential conflicts of interest, the firm may recommend products that benefit their other businesses.",
    extract: (data) => {
      const other = data?.FormInfo?.Part1A?.Item6?.Q6A;
      return {
        value: other ? "Has other business activities" : "Solely investment advisory",
        detail: other ? "Review for potential conflicts of interest" : null,
      };
    },
  },
  {
    id: "address",
    label: "Office Location",
    category: "basics",
    icon: "MapPin",
    importance: "info",
    description:
      "The firm's principal office. Proximity may matter for in-person meetings, but many firms operate remotely. Verify the address is a real office, not a P.O. box or virtual office, which could be a concern.",
    extract: (data) => {
      const addr = data?.MainAddr;
      if (!addr) return { value: "Not available", detail: null };
      return {
        value: `${addr.City || ""}, ${addr.State || ""} ${addr.Zip || ""}`.trim(),
        detail: addr.Strt1 || null,
      };
    },
  },
  {
    id: "website",
    label: "Firm Website",
    category: "basics",
    icon: "Globe",
    importance: "info",
    description:
      "The firm's official website. A professional, transparent website that clearly explains services, fees, and team members is a positive sign. Lack of a website for a firm managing significant assets is unusual.",
    extract: (data) => ({
      value: data?.WebAddr || "Not provided",
      detail: null,
      isLink: !!data?.WebAddr,
    }),
  },
];

export const CATEGORIES = {
  basics: { label: "Firm Overview", order: 1 },
  size: { label: "Firm Size & Capacity", order: 2 },
  fees: { label: "Fees & Compensation", order: 3 },
  risk: { label: "Risk & Compliance", order: 4 },
  fit: { label: "Services & Fit", order: 5 },
};

function formatCurrency(value) {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "N/A";
  if (num >= 1e12) return `$${(num / 1e12).toFixed(1)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(0)}K`;
  return `$${num.toLocaleString()}`;
}
