"use client";

import { useState } from "react";
import {
  Shield, Building2, DollarSign, Users, Receipt, AlertTriangle,
  Calendar, UserCheck, Briefcase, Lock, UsersRound, TrendingUp,
  GitBranch, MapPin, Globe,
} from "lucide-react";

const ICONS = { Shield, Building2, DollarSign, Users, Receipt, AlertTriangle, Calendar, UserCheck, Briefcase, Lock, UsersRound, TrendingUp, GitBranch, MapPin, Globe };

function getSentiment(dp) {
  const v = (dp.value || "").toLowerCase();
  if (dp.alert || v.includes("terminated") || v.includes("inactive") || v.includes("disclosures found")) return "negative";
  if (v.includes("not reported") || v.includes("not available") || v.includes("unknown") || v.includes("no brochure") || v.includes("see sec")) return "neutral";
  if (v.includes("active") || v.includes("approved") || v.includes("no disclosures") || v.includes("brochure available")) return "positive";
  return dp.importance === "info" ? "neutral" : "positive";
}

export default function DataPointCard({ dataPoint }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = ICONS[dataPoint.icon] || Shield;
  const sentiment = getSentiment(dataPoint);

  return (
    <div className={`dp-card importance-${dataPoint.importance} sentiment-${sentiment}`}>
      <div className="dp-card-header">
        <div className={`dp-icon sentiment-icon-${sentiment}`}><Icon size={18} /></div>
        <span className="dp-label">{dataPoint.label}</span>
      </div>

      <div className={`dp-value ${dataPoint.alert ? "alert" : ""}`}>
        {dataPoint.isLink && dataPoint.detail
          ? <a href={dataPoint.detail} target="_blank" rel="noopener noreferrer">{dataPoint.value}</a>
          : dataPoint.value}
      </div>

      {dataPoint.detail && !dataPoint.isLink && <div className="dp-detail">{dataPoint.detail}</div>}

      <button className="dp-description-toggle" onClick={() => setExpanded(!expanded)}>
        {expanded ? "Hide explanation" : "Why does this matter?"}
      </button>

      {expanded && <div className="dp-description">{dataPoint.description}</div>}
    </div>
  );
}
