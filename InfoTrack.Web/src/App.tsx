import { useState } from "react";

const DEFAULT_LOCATIONS = [
  "London", "Birmingham", "Leeds", "Manchester",
  "Sheffield", "Bradford", "Liverpool", "Bristol"
];

interface Solicitor {
  name: string;
  location: string;
  phone: string;
  address: string;
  website: string;
  reviewCount: number;
}

interface SearchResult {
  location: string;
  solicitors: Solicitor[];
  totalFound: number;
  scrapedAt: string;
}

type SortKey = "name" | "reviewCount" | "location";
type SortDir = "asc" | "desc";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  html, body, #root { width: 100%; min-height: 100vh; }

  body {
    background: #0f1117;
    color: #e8e6e1;
    font-family: 'DM Sans', sans-serif;
  }

  .app {
    width: 100%;
    min-height: 100vh;
    background: #0f1117;
    background-image: 
      radial-gradient(ellipse at 20% 0%, rgba(5,150,183,0.1) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 100%, rgba(5,150,183,0.06) 0%, transparent 50%);
  }

  .header {
    width: 100%;
    padding: 2.5rem 4rem;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    animation: fadeDown 0.8s ease both;
  }

  .header-left h1 {
    font-family: 'DM Serif Display', serif;
    font-size: 2.75rem;
    letter-spacing: -0.03em;
    line-height: 1;
    color: #0596B7;
    margin-bottom: 0.35rem;
  }

  .header-left p {
    color: rgba(255,255,255,0.45);
    font-size: 0.85rem;
    font-weight: 300;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .header-badge {
    background: rgba(5,150,183,0.12);
    border: 1px solid rgba(5,150,183,0.25);
    color: #0596B7;
    padding: 0.4rem 1rem;
    border-radius: 2px;
    font-size: 0.75rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    font-weight: 500;
  }

  .main { width: 100%; padding: 2.5rem 4rem; }

  .control-panel {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.09);
    border-radius: 6px;
    padding: 2rem;
    margin-bottom: 2.5rem;
    animation: fadeUp 0.8s ease 0.2s both;
  }

  .control-label {
    font-size: 0.7rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.4);
    margin-bottom: 1rem;
    font-weight: 500;
  }

  .tags { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.25rem; }

  .tag {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.85rem;
    background: rgba(5,150,183,0.1);
    border: 1px solid rgba(5,150,183,0.25);
    border-radius: 3px;
    color: #04d4f5;
    font-size: 0.875rem;
    font-weight: 500;
    transition: all 0.2s;
  }

  .tag:hover { background: rgba(5,150,183,0.18); }

  .tag-search {
    background: none;
    border: none;
    color: rgba(5,150,183,0.7);
    cursor: pointer;
    font-size: 12px;
    padding: 0;
    transition: color 0.15s;
    font-weight: 600;
  }

  .tag-search:hover { color: #04d4f5; }

  .tag-remove {
    background: none;
    border: none;
    color: rgba(5,150,183,0.55);
    cursor: pointer;
    font-size: 16px;
    line-height: 1;
    padding: 0;
    transition: color 0.15s;
  }

  .tag-remove:hover { color: #0596B7; }

  .input-row { display: flex; gap: 0.75rem; }

  .input-field {
    flex: 1;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 4px;
    padding: 0.7rem 1rem;
    color: #e8e6e1;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    outline: none;
    transition: border-color 0.2s;
  }

  .input-field:focus { border-color: rgba(5,150,183,0.5); }
  .input-field::placeholder { color: rgba(255,255,255,0.25); }

  .btn-add {
    padding: 0.7rem 1.25rem;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 4px;
    color: rgba(255,255,255,0.75);
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 500;
    transition: all 0.2s;
  }

  .btn-add:hover { background: rgba(255,255,255,0.12); color: white; }

  .btn-search {
    padding: 0.7rem 2rem;
    background: #0596B7;
    border: none;
    border-radius: 4px;
    color: white;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    transition: all 0.2s;
  }

  .btn-search:hover:not(:disabled) {
    background: #04b8e0;
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(5,150,183,0.3);
  }

  .btn-search:disabled {
    background: rgba(255,255,255,0.08);
    color: rgba(255,255,255,0.25);
    cursor: not-allowed;
  }

  .meta-row {
    font-size: 0.72rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.25);
    font-weight: 500;
    margin-bottom: 1rem;
  }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 1px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 6px;
    overflow: hidden;
    margin-bottom: 1.5rem;
    animation: fadeUp 0.6s ease both;
  }

  .summary-card {
    background: #0f1117;
    padding: 1.5rem;
    cursor: pointer;
    transition: background 0.2s;
    position: relative;
  }

  .summary-card:hover { background: rgba(5,150,183,0.06); }
  .summary-card.active { background: rgba(5,150,183,0.1); }

  .summary-card.active::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 2px;
    background: #0596B7;
  }

  .summary-card-location {
    font-size: 0.68rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.4);
    margin-bottom: 0.6rem;
    font-weight: 500;
  }

  .summary-card-count {
    font-family: 'DM Serif Display', serif;
    font-size: 2.25rem;
    color: #0596B7;
    line-height: 1;
    margin-bottom: 0.25rem;
  }

  .summary-card-label {
    font-size: 0.75rem;
    color: rgba(255,255,255,0.35);
    font-weight: 300;
  }

  .insights-panel {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 6px;
    padding: 1.75rem;
    margin-bottom: 1.5rem;
    animation: fadeUp 0.5s ease both;
  }

  .insights-label {
    font-size: 0.7rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.35);
    margin-bottom: 1.25rem;
    font-weight: 500;
  }

  .insights-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
    margin-bottom: 1.5rem;
  }

  .insight-stat-label {
    font-size: 0.72rem;
    color: rgba(255,255,255,0.35);
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 0.4rem;
  }

  .insight-stat-value {
    font-size: 1.25rem;
    font-weight: 700;
    color: #0596B7;
  }

  .insight-stat-sub {
    font-size: 0.8rem;
    color: rgba(255,255,255,0.4);
    margin-top: 0.2rem;
  }

  .detail-panel {
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 6px;
    overflow: hidden;
    animation: fadeUp 0.5s ease 0.1s both;
  }

  .detail-header {
    padding: 1.25rem 2rem;
    border-bottom: 1px solid rgba(255,255,255,0.07);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(255,255,255,0.02);
  }

  .detail-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.5rem;
    color: #f0ede8;
  }

  .detail-count {
    font-size: 0.78rem;
    color: rgba(255,255,255,0.35);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .btn-export {
    padding: 0.4rem 1rem;
    background: rgba(5,150,183,0.15);
    border: 1px solid rgba(5,150,183,0.3);
    border-radius: 4px;
    color: #04d4f5;
    cursor: pointer;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    transition: all 0.2s;
    font-family: 'DM Sans', sans-serif;
  }

  .btn-export:hover {
    background: rgba(5,150,183,0.25);
    border-color: rgba(5,150,183,0.5);
  }

  table { width: 100%; border-collapse: collapse; }

  thead th {
    padding: 0.85rem 2rem;
    text-align: left;
    font-size: 0.68rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.3);
    font-weight: 500;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    background: rgba(255,255,255,0.01);
    cursor: pointer;
    user-select: none;
    transition: color 0.15s;
  }

  thead th:hover { color: rgba(255,255,255,0.6); }
  thead th.sorted { color: #0596B7; }

  tbody tr {
    border-bottom: 1px solid rgba(255,255,255,0.04);
    transition: background 0.15s;
  }

  tbody tr:hover { background: rgba(255,255,255,0.03); }
  tbody tr:last-child { border-bottom: none; }
  tbody td { padding: 1rem 2rem; }

  .td-name { font-weight: 600; color: #f0ede8; font-size: 0.9rem; }

  .td-phone a {
    color: rgba(255,255,255,0.55);
    text-decoration: none;
    font-size: 0.85rem;
    transition: color 0.15s;
  }

  .td-phone a:hover { color: #0596B7; }

  .td-address {
    color: rgba(255,255,255,0.4);
    font-size: 0.82rem;
    font-weight: 300;
    max-width: 300px;
  }

  .review-badge {
    display: inline-block;
    background: rgba(5,150,183,0.12);
    color: #04d4f5;
    padding: 0.2rem 0.6rem;
    border-radius: 3px;
    font-size: 0.8rem;
    font-weight: 600;
  }

  .visit-link {
    color: rgba(255,255,255,0.3);
    text-decoration: none;
    font-size: 0.82rem;
    transition: color 0.15s;
    font-weight: 500;
  }

  .visit-link:hover { color: #0596B7; }

  .empty-state {
    text-align: center;
    padding: 7rem 2rem;
    animation: fadeUp 0.8s ease 0.3s both;
  }

  .empty-state-title {
    font-family: 'DM Serif Display', serif;
    font-size: 2.25rem;
    color: rgba(255,255,255,0.12);
    margin-bottom: 0.75rem;
  }

  .empty-state-sub {
    color: rgba(255,255,255,0.22);
    font-size: 0.875rem;
    font-weight: 300;
  }

  @keyframes fadeDown {
    from { opacity: 0; transform: translateY(-16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .loading-text { display: flex; align-items: center; gap: 0.5rem; }

  .dot {
    width: 4px; height: 4px;
    background: rgba(255,255,255,0.7);
    border-radius: 50%;
    animation: pulse 1.2s ease infinite;
  }

  .dot:nth-child(2) { animation-delay: 0.2s; }
  .dot:nth-child(3) { animation-delay: 0.4s; }

  @keyframes pulse {
    0%, 100% { opacity: 0.3; transform: scale(0.8); }
    50% { opacity: 1; transform: scale(1.2); }
  }
`;

export default function App() {
  const [locations, setLocations] = useState<string[]>(DEFAULT_LOCATIONS);
  const [newLocation, setNewLocation] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("reviewCount");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const addLocation = () => {
    const trimmed = newLocation.trim();
    if (trimmed && !locations.includes(trimmed)) {
      setLocations([...locations, trimmed]);
      setNewLocation("");
    }
  };

  const removeLocation = (loc: string) => {
    setLocations(locations.filter(l => l !== loc));
  };

  const searchAll = async () => {
    setLoading(true);
    setResults([]);
    try {
      const res = await fetch("http://localhost:5051/api/solicitor/search/multiple", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(locations)
      });
      const data = await res.json();
      setResults(data);
      if (data.length > 0) setSelectedLocation(data[0].location);
    } finally {
      setLoading(false);
    }
  };

  const searchSingle = async (location: string) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5051/api/solicitor/search?location=${encodeURIComponent(location)}`);
      const data = await res.json();
      setResults(prev => {
        const filtered = prev.filter(r => r.location !== location);
        return [...filtered, data];
      });
      setSelectedLocation(location);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sortIndicator = (key: SortKey) => {
    if (sortKey !== key) return " ↕";
    return sortDir === "asc" ? " ↑" : " ↓";
  };

  const getSortedSolicitors = (solicitors: Solicitor[]) => {
    return [...solicitors].sort((a, b) => {
      let comparison = 0;
      if (sortKey === "name") comparison = a.name.localeCompare(b.name);
      if (sortKey === "reviewCount") comparison = a.reviewCount - b.reviewCount;
      if (sortKey === "location") comparison = a.location.localeCompare(b.location);
      return sortDir === "asc" ? comparison : -comparison;
    });
  };

  const exportToCSV = () => {
    const rows = [["Firm", "Location", "Phone", "Address", "Reviews", "Website"]];
    results.forEach(r => {
      r.solicitors.forEach(s => {
        rows.push([s.name, s.location, s.phone, s.address, s.reviewCount.toString(), s.website]);
      });
    });
    const csv = rows.map(row =>
      row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(",")
    ).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `solicitors-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedResult = results.find(r => r.location === selectedLocation);
  const totalSolicitors = results.reduce((sum, r) => sum + r.totalFound, 0);

  const getInsights = () => {
    if (results.length === 0) return null;
    const allSolicitors = results.flatMap(r => r.solicitors);
    const topByReviews = [...allSolicitors]
      .filter(s => s.reviewCount > 0)
      .sort((a, b) => b.reviewCount - a.reviewCount)
      .slice(0, 5);
    const bestLocation = [...results].sort((a, b) => b.totalFound - a.totalFound)[0];
    const solicitorsWithReviews = allSolicitors.filter(s => s.reviewCount > 0);
    const avgReviews = solicitorsWithReviews.length > 0
      ? Math.round(
          solicitorsWithReviews.reduce((sum, s) => sum + s.reviewCount, 0) / solicitorsWithReviews.length
        )
      : 0;
    return { topByReviews, bestLocation, avgReviews, total: allSolicitors.length };
  };
  

  const insights = getInsights();

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <header className="header">
          <div className="header-left">
            <h1>InfoTrack</h1>
            <p>Solicitor Intelligence Platform</p>
          </div>
          <div className="header-badge">Automated Intelligence</div>
        </header>

        <main className="main">
          <div className="control-panel">
            <div className="control-label">Target Locations — click ⚡ to search one location</div>
            <div className="tags">
              {locations.map(loc => (
                <span key={loc} className="tag">
                  <button className="tag-search" onClick={() => searchSingle(loc)} title={`Search ${loc} only`}>⚡</button>
                  {loc}
                  <button className="tag-remove" onClick={() => removeLocation(loc)}>×</button>
                </span>
              ))}
            </div>
            <div className="input-row">
              <input
                className="input-field"
                value={newLocation}
                onChange={e => setNewLocation(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addLocation()}
                placeholder="Add location..."
              />
              <button className="btn-add" onClick={addLocation}>+ Add</button>
              <button
                className="btn-search"
                onClick={searchAll}
                disabled={loading || locations.length === 0}
              >
                {loading ? (
                  <span className="loading-text">
                    Searching
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </span>
                ) : "Search All"}
              </button>
            </div>
          </div>

          {results.length > 0 && (
            <>
              <div className="meta-row">
                {totalSolicitors} solicitors found across {results.length} locations — click a card to explore
              </div>

              <div className="summary-grid">
                {results.map(r => (
                  <div
                    key={r.location}
                    className={`summary-card ${selectedLocation === r.location ? "active" : ""}`}
                    onClick={() => setSelectedLocation(r.location)}
                  >
                    <div className="summary-card-location">{r.location}</div>
                    <div className="summary-card-count">{r.totalFound}</div>
                    <div className="summary-card-label">solicitors found</div>
                  </div>
                ))}
              </div>

              {insights && (
                <div className="insights-panel">
                  <div className="insights-label">Key Insights</div>
                  <div className="insights-stats">
                    <div>
                      <div className="insight-stat-label">Most Solicitors</div>
                      <div className="insight-stat-value">{insights.bestLocation.location}</div>
                      <div className="insight-stat-sub">{insights.bestLocation.totalFound} found</div>
                    </div>
                    <div>
                      <div className="insight-stat-label">Avg Reviews Per Firm</div>
                      <div className="insight-stat-value">{insights.avgReviews}</div>
                      <div className="insight-stat-sub">across firms with reviews</div>
                    </div>
                    <div>
                      <div className="insight-stat-label">Total Found</div>
                      <div className="insight-stat-value">{totalSolicitors}</div>
                      <div className="insight-stat-sub">across {results.length} locations</div>
                    </div>
                  </div>


                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "1.25rem" }}>
                    <div className="insights-label" style={{ marginBottom: "0.75rem" }}>
                      National Ranking — Top 5 Firms by Reviews
                    </div>
                    <table>
                      <thead>
                        <tr>
                          <th>Rank</th>
                          <th>Firm</th>
                          <th>Location</th>
                          <th style={{ textAlign: "center" }}>Reviews</th>
                        </tr>
                      </thead>
                      <tbody>
                        {insights.topByReviews.map((s, i) => (
                          <tr key={i}>
                            <td style={{ color: "#0596B7", fontWeight: 700 }}>#{i + 1}</td>
                            <td className="td-name">{s.name}</td>
                            <td style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.82rem" }}>{s.location}</td>
                            <td style={{ textAlign: "center" }}>
                              <span className="review-badge">{s.reviewCount}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedResult && (
                <div className="detail-panel">
                  <div className="detail-header">
                    <div className="detail-title">{selectedResult.location}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div className="detail-count">
                        {selectedResult.totalFound} results · {new Date(selectedResult.scrapedAt).toLocaleTimeString()}
                      </div>
                      <button className="btn-export" onClick={exportToCSV}>
                        Export CSV ↓
                      </button>
                    </div>
                  </div>
                  <table>
                    <thead>
                      <tr>
                        <th className={sortKey === "name" ? "sorted" : ""} onClick={() => handleSort("name")}>
                          Firm{sortIndicator("name")}
                        </th>
                        <th>Phone</th>
                        <th>Address</th>
                        <th className={sortKey === "reviewCount" ? "sorted" : ""} onClick={() => handleSort("reviewCount")} style={{ textAlign: "center" }}>
                          Reviews{sortIndicator("reviewCount")}
                        </th>
                        <th style={{ textAlign: "center" }}>Website</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getSortedSolicitors(selectedResult.solicitors).map((s, i) => (
                        <tr key={i}>
                          <td className="td-name">{s.name}</td>
                          <td className="td-phone">
                            <a href={`tel:${s.phone}`}>{s.phone}</a>
                          </td>
                          <td className="td-address">{s.address}</td>
                          <td style={{ textAlign: "center" }}>
                            {s.reviewCount > 0 && (
                              <span className="review-badge">{s.reviewCount}</span>
                            )}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            {s.website && (
                              <a href={s.website} target="_blank" rel="noopener noreferrer" className="visit-link">
                                Visit →
                              </a>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {results.length === 0 && !loading && (
            <div className="empty-state">
              <div className="empty-state-title">Ready to search</div>
              <div className="empty-state-sub">
                Configure your target locations and run the search to extract solicitor intelligence
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
