export function buildDataPoints(basic, addr, regStatus, brochures, scopeFlags, crd, disc) {
  const isIA = basic.isIAFirm === "Y" || !!basic.iaScope;
  const isBD = !!basic.bcScope || !!basic.bdSECNumber || !!basic.firmType;

  const scope = basic.iaScope || basic.firmStatus || basic.bcScope
    || (regStatus[0]?.status) || "Unknown";

  const name = basic.firmName || "N/A";
  const otherNames = (basic.otherNames || []).filter(n => n !== name).join(", ");
  const secNum = basic.iaSECNumber || basic.bdSECNumber || "";
  const secNumType = basic.iaSECNumberType || "";

  const secReg = regStatus.find(r => r.secJurisdiction === "SEC") || regStatus[0] || {};
  const regDate = secReg.effectiveDate || "";

  const isSEC = scopeFlags.isSECRegistered === "Y";
  const isState = scopeFlags.isStateRegistered === "Y";
  const isERA = scopeFlags.isERARegistered === "Y" || scopeFlags.isSECERARegistered === "Y";

  const hasBrochure = brochures.part2ExemptFlag?.trim() !== ""
    && brochures.part2ExemptFlag !== "Y"
    && brochures.brochuredetails?.length > 0;

  const aum = basic.assetsUnderManagement;
  const employees = basic.numberOfEmployees;

  let regType;
  if (isIA && isBD) regType = "Investment Adviser & Broker-Dealer";
  else if (isIA) regType = isSEC ? "SEC-Registered Investment Adviser" : (isState ? "State-Registered Investment Adviser" : "Investment Adviser");
  else if (isBD) regType = "Broker-Dealer";
  else regType = regStatus.length ? (secReg.secJurisdiction || "Registered") : "See SEC filing";

  return [
    {
      id: "registration_status", label: "Registration Status", category: "basics",
      icon: "Shield", importance: "critical",
      description: "Confirms the firm is legally registered with the SEC or state regulators. An unregistered or terminated adviser is a major red flag.",
      value: scope,
      detail: secNum ? `SEC# ${secNumType ? secNumType + "-" : ""}${secNum}` : (regDate ? `Effective: ${regDate}` : null),
      alert: scope === "INACTIVE" || scope === "Terminated",
    },
    {
      id: "firm_name", label: "Firm Name & CRD", category: "basics",
      icon: "Building2", importance: "info",
      description: "The CRD number is a unique ID assigned by FINRA. Use it to look up the firm across regulatory databases.",
      value: name,
      detail: `CRD #${basic.firmId || crd}` + (otherNames ? `, also known as: ${otherNames}` : ""),
    },
    {
      id: "registration_type", label: "Registration Type", category: "basics",
      icon: "Shield", importance: "medium",
      description: "IA firms have a fiduciary duty to act in your best interest. BD firms follow a suitability standard, which is a lower bar.",
      value: regType,
      detail: regDate ? `Registered since ${regDate}` : null,
    },
    {
      id: "disciplinary", label: "Disciplinary History", category: "risk",
      icon: "AlertTriangle", importance: "critical",
      description: "Indicates whether the firm or its employees have been involved in legal, regulatory, or disciplinary events. Even one disclosure warrants careful review.",
      value: disc.hasDisclosures ? "Disclosures found: review carefully" : "No disclosures reported",
      detail: disc.hasDisclosures
        ? [disc.iaDisclosure ? "IA disclosures" : null, disc.bdDisclosure ? "BD disclosures" : null].filter(Boolean).join(" & ") + " on file"
        : "Clean record on file",
      alert: disc.hasDisclosures,
    },
    {
      id: "address", label: "Office Location", category: "basics",
      icon: "MapPin", importance: "info",
      description: "The firm's principal office. Verify it's a real office, not a P.O. box.",
      value: [addr.street1, addr.city, addr.state, addr.zipCode].filter(Boolean).join(", ") || "Not available",
      detail: addr.country || null,
    },
    {
      id: "reg_date", label: "Registration Date", category: "basics",
      icon: "Calendar", importance: "medium",
      description: "When the firm first registered. Longer track records give you more history to evaluate.",
      value: regDate || "Not available",
      detail: regDate ? `Registered with ${secReg.secJurisdiction || "regulators"}, Status: ${secReg.status || "Unknown"}` : null,
    },
    {
      id: "jurisdictions", label: "Regulatory Jurisdictions", category: "size",
      icon: "Globe", importance: "medium",
      description: "Which regulatory bodies the firm is registered with. SEC registration is required for firms with over $100M in AUM.",
      value: regStatus.map(r => `${r.secJurisdiction}: ${r.status}`).join(", ") || "Not available",
    },
    {
      id: "brochure", label: "Form ADV Part 2 (Brochure)", category: "fit",
      icon: "Briefcase", importance: "high",
      description: "A plain-English disclosure document describing the firm's services, fees, conflicts of interest, and disciplinary history.",
      value: hasBrochure ? "Brochure available" : (brochures.part2ExemptFlag === "Y" ? "Exempt from Part 2" : "No brochure on file"),
      detail: hasBrochure ? `${brochures.brochuredetails.length} brochure(s) on file` : null,
    },
    {
      id: "aum", label: "Assets Under Management", category: "size",
      icon: "DollarSign", importance: "high",
      description: "Total assets the firm manages. Firms with >$100M AUM must register with the SEC.",
      value: aum != null ? fmtCurrency(aum) : "Not reported in summary",
      detail: aum != null ? "Reported in latest Form ADV" : "Check the full Form ADV for AUM details",
    },
    {
      id: "employees", label: "Number of Employees", category: "size",
      icon: "Users", importance: "medium",
      description: "Gives a sense of firm size and capacity.",
      value: employees != null ? `${employees.toLocaleString()} employees` : "Not reported in summary",
      detail: employees != null ? "From latest Form ADV filing" : null,
    },
    {
      id: "firm_structure", label: "Firm Type & Structure", category: "basics",
      icon: "GitBranch", importance: "info",
      description: "Registration types and legal structure. Dual IA/BD registration can create conflicts of interest.",
      value: [isIA ? "Investment Adviser" : null, isBD ? "Broker-Dealer" : null, isERA ? "Exempt Reporting" : null].filter(Boolean).join(", ") || regType,
      detail: [
        basic.firmType ? `Organization: ${basic.firmType}` : null,
        basic.formedState ? `Formed in ${basic.formedState}` : null,
        basic.formedDate ? `(${basic.formedDate})` : null,
        basic.districtName ? `District: ${basic.districtName}` : null,
      ].filter(Boolean).join(" ") || null,
    },
    {
      id: "other_names", label: "Other Business Names", category: "fit",
      icon: "Briefcase", importance: "medium",
      description: "Other names the firm operates under. Multiple names could indicate different brands or service lines.",
      value: otherNames || "No other names on file",
    },
    {
      id: "sec_link", label: "Full SEC Filing", category: "fit",
      icon: "Globe", importance: "info",
      description: "The complete Form ADV filing on SEC.gov with hundreds of additional data points.",
      value: "View complete Form ADV on SEC.gov",
      detail: `https://adviserinfo.sec.gov/firm/summary/${crd}`,
      isLink: true,
    },
  ];
}

function fmtCurrency(n) {
  if (n == null) return "N/A";
  if (n >= 1e12) return `$${(n / 1e12).toFixed(1)} trillion`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)} billion`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)} million`;
  return `$${n.toLocaleString()}`;
}
