import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getFirmDetail } from "../services/api";
import DataPointCard from "../components/DataPointCard";

const CATEGORY_ORDER = ["basics", "size", "fees", "risk", "fit"];

export default function FirmDetailPage() {
  const { crd } = useParams();
  const [firm, setFirm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getFirmDetail(crd)
      .then((data) => {
        if (!cancelled) setFirm(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [crd]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <div className="loading-text">Loading firm data from SEC...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>Unable to Load Firm Data</h3>
        <p>{error}</p>
        <p style={{ marginTop: "var(--space-md)" }}>
          <Link to="/">Return to search</Link>
        </p>
      </div>
    );
  }

  if (!firm) return null;

  const grouped = firm.groupedDataPoints || {};

  return (
    <div>
      <Link
        to="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "4px",
          fontSize: "0.85rem",
          color: "var(--color-text-muted)",
          marginBottom: "var(--space-lg)",
        }}
      >
        <ArrowLeft size={14} />
        Back to search
      </Link>

      <div className="firm-header">
        <div className="firm-header-top">
          <div>
            <h1>{firm.firmName}</h1>
            {firm.legalName && firm.legalName !== firm.firmName && (
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
                Legal name: {firm.legalName}
              </p>
            )}
          </div>
          <div style={{ display: "flex", gap: "var(--space-sm)", alignItems: "center" }}>
            <span className="firm-crd-badge">CRD #{firm.crdNumber}</span>
            <a
              href={firm.secLink}
              target="_blank"
              rel="noopener noreferrer"
              className="sec-link-btn"
            >
              View on SEC <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>

      {CATEGORY_ORDER.map((catId) => {
        const category = grouped[catId];
        if (!category || !category.dataPoints?.length) return null;

        return (
          <section key={catId} className="category-section">
            <h2 className="category-title">{category.label}</h2>
            <div className="data-points-grid">
              {category.dataPoints.map((dp) => (
                <DataPointCard key={dp.id} dataPoint={dp} />
              ))}
            </div>
          </section>
        );
      })}

      {firm.brochures && firm.brochures.length > 0 && (
        <section className="category-section">
          <h2 className="category-title">Form ADV Part 2 Brochures</h2>
          <p style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", marginBottom: "var(--space-md)" }}>
            Detailed info on services, fees, disciplinary history, and conflicts of interest.
          </p>
          <div className="results-list">
            {firm.brochures.map((brochure, idx) => (
              <a
                key={idx}
                href={brochure.url || brochure.BrochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="result-card"
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <span>{brochure.name || brochure.BrochureName || `Brochure ${idx + 1}`}</span>
                <ExternalLink size={16} />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
