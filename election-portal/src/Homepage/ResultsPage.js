import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import "./ResultsPage.css"; // pure CSS for this page

// Single source of truth for the results API
const RESULTS_API = "/api/public-elections/results";

const fmtDate = (v) => {
  if (!v) return "-";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleDateString();
};

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#f97316", "#22c55e", "#e11d48", "#0ea5e9"];

export default function ResultsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [rows, setRows] = React.useState([]);

  const [detail, setDetail] = React.useState(null);
  const [dLoading, setDLoading] = React.useState(false);
  const [dError, setDError] = React.useState("");
  const [expired, setExpired] = React.useState(false);

  // ---- LIST ----
  const fetchList = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const ts = Date.now();
      const r = await fetch(`${RESULTS_API}?ts=${ts}`, { credentials: "include" });
      if (!r.ok) throw new Error(await r.text());
      const data = await r.json();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      const msg = (e?.message || "Failed to load results").slice(0, 200);
      setError(msg);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ---- DETAIL ----
  const fetchDetail = React.useCallback(async (eid) => {
    setDLoading(true);
    setDError("");
    setDetail(null);
    setExpired(false);
    try {
      const ts = Date.now();
      const r = await fetch(`${RESULTS_API}/${encodeURIComponent(eid)}?ts=${ts}`, { credentials: "include" });
      if (r.status === 403) { // viewing window expired (2-day rule)
        setExpired(true);
        setDetail(null);
        return;
      }
      if (!r.ok) {
        const txt = await r.text().catch(() => "");
        throw new Error(txt || `HTTP ${r.status}`);
      }
      const data = await r.json();
      setDetail(data);
    } catch (e) {
      const msg = (e?.message || "Failed to load election result").slice(0, 200);
      setDError(msg);
    } finally {
      setDLoading(false);
    }
  }, []);

  React.useEffect(() => { fetchList(); }, [fetchList]);

  React.useEffect(() => {
    if (id) fetchDetail(id);
  }, [id, fetchDetail]);

  const openDetail = (eid) => navigate(`/results/${eid}`);
  const closeDetail = () => navigate(`/results`);

  return (
    <div className="results-page">
      <div className="container content">
        {loading ? (
          <div className="muted">Loading results…</div>
        ) : error ? (
          <div className="error">{error}</div>
        ) : rows.length === 0 ? (
          <div className="empty">No completed elections yet.</div>
        ) : (
          <div className="card-grid">
            {rows.map(e => (
              <button
                key={e._id}
                onClick={() => openDetail(e._id)}
                className="card"
                aria-label={`Open results for ${e.title || "election"}`}
              >
                <div className="card-header">
                  <h3 className="card-title">{e.title || "Untitled Election"}</h3>
                  <span className="badge">{fmtDate(e.endDate)}</span>
                </div>
                <p className="card-subtitle">{e.positionLabel || "—"}</p>

                <div className="winner-row">
                  {e.winnerPhoto ? (
                    <img className="avatar" src={e.winnerPhoto} alt={e.winnerName || "Winner"} />
                  ) : (
                    <div className="avatar avatar--placeholder" aria-hidden />
                  )}
                  <div className="winner-meta">
                    <div className="winner-name">{e.winnerName || "No winner"}</div>
                    <div className="winner-votes">Total votes: {e.totalVotes}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {id && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-titleblock">
                <div className="modal-title">{detail?.title || "Election"}</div>
                <div className="modal-subtitle">
                  {detail?.positionLabel || "—"} · Ended: {fmtDate(detail?.endDate)}
                </div>
              </div>
              <button className="btn btn--outline" onClick={closeDetail}>Close</button>
            </div>

            <div className="modal-body">
              {expired ? (
                <div className="center muted" style={{ width: "100%" }}>
                  Results unavailable — viewing period expired.
                </div>
              ) : dLoading && !detail ? (
                <div className="center muted" style={{ width: "100%" }}>
                  Loading…
                </div>
              ) : dError ? (
                <div className="center error" style={{ width: "100%" }}>
                  {dError}
                </div>
              ) : (
                <>
                  {/* LEFT: Winner + Table */}
                  <div className="left-col">
                    {/* Winner */}
                    <div className="winner-large">
                      {detail?.winner?.photo ? (
                        <img
                          className="avatar-lg"
                          src={detail.winner.photo}
                          alt={detail.winner.name || "Winner"}
                          onError={(e) => (e.currentTarget.style.display = "none")}
                        />
                      ) : (
                        <div className="avatar-lg avatar--placeholder" />
                      )}
                      <div>
                        <div className="label-sm">Winner</div>
                        <div className="winner-large-name">
                          {detail?.winner?.name || "—"}
                          {detail?.winner?.party ? (
                            <span className="muted"> ({detail.winner.party})</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Table */}
                    <div className="table-wrap">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Candidate</th>
                            <th className="t-right">Votes</th>
                            <th className="t-right">%</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(detail?.candidates || []).length ? (
                            detail.candidates.map((c) => (
                              <tr key={c._id}>
                                <td>
                                  <div className="cand">
                                    {c.photo ? (
                                      <img
                                        className="avatar-sm"
                                        src={c.photo}
                                        alt={c.name}
                                        onError={(e) => (e.currentTarget.style.display = "none")}
                                      />
                                    ) : (
                                      <div className="avatar-sm avatar--placeholder" />
                                    )}
                                    <div className="cand-meta">
                                      <div className="cand-name">{c.name}</div>
                                      {c.party ? <div className="cand-party">{c.party}</div> : null}
                                    </div>
                                  </div>
                                </td>
                                <td className="t-right">{c.votes}</td>
                                <td className="t-right">{c.percent}%</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={3} className="center muted">
                                No votes yet
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="totals">
                      Total votes: <span className="strong">{detail?.totalVotes || 0}</span>
                    </div>
                  </div>

                  {/* RIGHT: Pie chart */}
                  <div className="right-col">
                    <div className="chart-box">
                      {(detail?.candidates || []).length > 0 && (detail?.totalVotes || 0) > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={detail.candidates}
                              dataKey="votes"
                              nameKey="name"
                              outerRadius="90%"
                              label={({ name, percent }) =>
                                `${name} ${(percent * 100).toFixed(0)}%`
                              }
                            >
                              {detail.candidates.map((_, i) => (
                                <Cell key={`c-${i}`} fill={COLORS[i % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="center muted">No votes yet</div>
                      )}
                    </div>

                    <div className="totals">
                      Total votes: <span className="strong">{detail?.totalVotes || 0}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
