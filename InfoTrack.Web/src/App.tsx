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

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  html, body, #root {
    width: 100%;
    min-height: 100vh;
  }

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
      radial-gradient(ellipse at 20% 0%, rgba(255, 200, 50, 0.1) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 100%, rgba(255, 200, 50, 0.06) 0%, transparent 50%);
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
    color: #ffc832;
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
    background: rgba(255,200,50,0.12);
    border: 1px solid rgba(255,200,50,0.25);
    color: #ffc832;
    padding: 0.4rem 1rem;
    border-radius: 2px;
    font-size: 0.75rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    font-weight: 500;
  }

  .main {
    width: 100%;
    padding: 2.5rem 4rem;
  }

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
    background: rgba(255,200,50,0.1);
    border: 1px solid rgba(255,200,50,0.25);
    border-radius: 3px;
    color: #ffd454;
    font-size: 0.875rem;
    font-weight: 500;
    transition: all 0.2s;
  }

  .tag:hover { background: rgba(255,200,50,0.18); }

  .tag-remove {
    background: none;
    border: none;
    color: rgba(255,200,50,0.55);
    cursor: pointer;
    font-size: 16px;
    line-height: 1;
    padding: 0;
    transition: color 0.15s;
  }

  .tag-remove:hover { color: #ffc832; }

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

  .input-field:focus { border-color: rgba(255,200,50,0.5); }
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
    background: #ffc832;
    border: none;
    border-radius: 4px;
    color: #0f1117;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    transition: all 0.2s;
  }

  .btn-search:hover:not(:disabled) {
    background: #ffd454;
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(255,200,50,0.3);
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
    margin-bottom: 2.5rem;
    animation: fadeUp 0.6s ease both;
  }

  .summary-card {
    background: #0f1117;
    padding: 1.5rem;
    cursor: pointer;
    transition: background 0.2s;
    position: relative;
  }

  .summary-card:hover { background: rgba(255,200,50,0.06); }
  .summary-card.active { background: rgba(255,200,50,0.1); }

  .summary-card.active::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 2px;
    background: #ffc832;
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
    color: #ffc832;
    line-height: 1;
    margin-bottom: 0.25rem;
  }

  .summary-card-label {
    font-size: 0.75rem;
    color: rgba(255,255,255,0.35);
    font-weight: 300;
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
  }

  tbody tr {
    border-bottom: 1px solid rgba(255,255,255,0.04);
    transition: background 0.15s;
  }

  tbody tr:hover { background: rgba(255,255,255,0.03); }
  tbody td { padding: 1rem 2rem; }

  .td-name {
    font-weight: 600;
    color: #f0ede8;
    font-size: 0.9rem;
  }

  .td-phone a {
    color: rgba(255,255,255,0.55);
    text-decoration: none;
    font-size: 0.85rem;
    font-weight: 400;
    transition: color 0.15s;
  }

  .td-phone a:hover { color: #ffc832; }

  .td-address {
    color: rgba(255,255,255,0.4);
    font-size: 0.82rem;
    font-weight: 300;
    max-width: 300px;
  }

  .review-badge {
    display: inline-block;
    background: rgba(255,200,50,0.12);
    color: #ffd454;
    padding: 0.2rem 0.6rem;
    border-radius: 3px;
    font-size: 0.8rem;
    font-weight: 600;
  }

  .visit-link {
    color: rgba(255,255,255,0.3);
    text-decoration: none;
    font-size: 0.82rem;
    letter-spacing: 0.04em;
    transition: color 0.15s;
    font-weight: 500;
  }

  .visit-link:hover { color: #ffc832; }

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
    letter-spacing: 0.04em;
  }

  @keyframes fadeDown {
    from { opacity: 0; transform: translateY(-16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .loading-text {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .dot {
    width: 4px; height: 4px;
    background: rgba(10,10,15,0.5);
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

  const search = async () => {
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

  const selectedResult = results.find(r => r.location === selectedLocation);
  const totalSolicitors = results.reduce((sum, r) => sum + r.totalFound, 0);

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
            <div className="control-label">Target Locations</div>
            <div className="tags">
              {locations.map(loc => (
                <span key={loc} className="tag">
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
                onClick={search}
                disabled={loading || locations.length === 0}
              >
                {loading ? (
                  <span className="loading-text">
                    Searching
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </span>
                ) : "Run Search"}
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

              {selectedResult && (
                <div className="detail-panel">
                  <div className="detail-header">
                    <div className="detail-title">{selectedResult.location}</div>
                    <div className="detail-count">
                      {selectedResult.totalFound} results · scraped {new Date(selectedResult.scrapedAt).toLocaleTimeString()}
                    </div>
                  </div>
                  <table>
                    <thead>
                      <tr>
                        <th>Firm</th>
                        <th>Phone</th>
                        <th>Address</th>
                        <th style={{ textAlign: "center" }}>Reviews</th>
                        <th style={{ textAlign: "center" }}>Website</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedResult.solicitors.map((s, i) => (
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
                              <a
                                href={s.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="visit-link"
                              >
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
