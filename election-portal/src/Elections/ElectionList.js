import React from 'react';
import { Link } from 'react-router-dom';
import './elections.css';

const API_BASE = process.env.REACT_APP_API_BASE || '';
const api = (p) => (API_BASE ? `${API_BASE}${p}` : p);

export default function ElectionList() {
  const [active, setActive] = React.useState([]);
  const [upcoming, setUpcoming] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(api('/api/elections/public'), { credentials: 'include' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) throw new Error(`Bad response ${res.status}`);
        const json = await res.json();
        if (!alive) return;
        setActive(Array.isArray(json.active) ? json.active : []);
        setUpcoming(Array.isArray(json.upcoming) ? json.upcoming : []);
      } catch (e) {
        if (alive) setError(e.message || 'Failed to load elections');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '-');

  if (loading) return <div className="el-wrap"><div className="el-msg">Loading elections…</div></div>;
  if (error)   return <div className="el-wrap"><div className="el-msg el-error">{error}</div></div>;

  return (
    <div className="el-wrap">
      <h1 className="el-title">Elections</h1>

      <section className="el-section">
        <h2 className="el-subtitle">Active</h2>
        {active.length === 0 ? <div className="el-empty">No active elections</div> : (
          <div className="el-grid">
            {active.map(e => (
              <Link key={e._id} to={`/elections/${e._id}`} className="el-card">
                <h3 className="el-card__title">{e.title || 'Untitled'}</h3>
                <p className="el-card__pos">
                  {(e.positions || []).map(p => p?.description).filter(Boolean).join(', ') || '—'}
                </p>
                <div className="el-card__dates">
                  <span>Start: {fmt(e.startDate)}</span>
                  <span>End: {fmt(e.endDate)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="el-section">
        <h2 className="el-subtitle">Upcoming</h2>
        {upcoming.length === 0 ? <div className="el-empty">No upcoming elections</div> : (
          <div className="el-grid">
            {upcoming.map(e => (
              <Link key={e._id} to={`/elections/${e._id}`} className="el-card">
                <h3 className="el-card__title">{e.title || 'Untitled'}</h3>
                <p className="el-card__pos">
                  {(e.positions || []).map(p => p?.description).filter(Boolean).join(', ') || '—'}
                </p>
                <div className="el-card__dates">
                  <span>Start: {fmt(e.startDate)}</span>
                  <span>End: {fmt(e.endDate)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
