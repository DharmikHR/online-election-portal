import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './elections.css';

const API_BASE = process.env.REACT_APP_API_BASE || '';
const api = (p) => (API_BASE ? `${API_BASE}${p}` : p);

export default function ElectionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [e, setE] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [alreadyVoted, setAlreadyVoted] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // details
        const res = await fetch(api(`/api/elections/${id}`), { credentials: 'include' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) throw new Error(`Bad response ${res.status}`);
        const json = await res.json();
        if (alive) setE(json);

        // voted?
        try {
          const r2 = await fetch(api(`/api/elections/${id}/voted`), { credentials: 'include' });
          if (r2.ok) {
            const j2 = await r2.json();
            if (alive) setAlreadyVoted(!!j2.voted);
          }
        } catch (_) { }
      } catch (e) {
        if (alive) setError(e.message || 'Failed to load election');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  const fmt = (d) => (d ? new Date(d).toLocaleString() : '-');

  if (loading) return <div className="el-wrap"><div className="el-msg">Loading…</div></div>;
  if (error) return <div className="el-wrap"><div className="el-msg el-error">{error}</div></div>;
  if (!e) return null;

  const now = Date.now();
  const s = e.startDate ? new Date(e.startDate).getTime() : 0;
  const ed = e.endDate ? new Date(e.endDate).getTime() : 0;
  const isActive = now >= s && now <= ed;
  const isUpcoming = now < s;
  const isEnded = now > ed;

  // Redirect to vote page if logged in; otherwise to login with a message
  const handleVoteNow = async () => {
    // 1) Check localStorage token (your app sets this on login)
    const token = sessionStorage.getItem('authToken');
    if (token && token.trim() !== '') {
      navigate(`/elections/${id}/vote`);
      return;
    }
    // // 2) Optional cookie-session check (safe to keep; remove if you don’t have /api/auth/me)
    // try {
    //   const r = await fetch('/api/auth/me', { credentials: 'include' });
    //   if (r.ok) {
    //     navigate(`/elections/${id}/vote`);
    //     return;
    //   }
    // } catch (_) {
    //   // ignore and fall through
    // }

    // 3) Not logged in → go to login with message and return path
    navigate('/login', {
      state: { msg: 'Please login first to vote.', from: `/elections/${id}` }
    });
  };




  return (
    <div className="el-wrap">
      <button className="el-back" onClick={() => navigate(-1)}>← Back</button>
      <h1 className="el-title">{e.title || 'Election'}</h1>

      <div className="el-detail">
        <div className="el-detail__row"><strong>Positions:</strong> {(e.positions || []).map(p => p?.description).filter(Boolean).join(', ') || '—'}</div>
        <div className="el-detail__row"><strong>Start:</strong> {fmt(e.startDate)}</div>
        <div className="el-detail__row"><strong>End:</strong> {fmt(e.endDate)}</div>
        {e.description && <div className="el-detail__row"><strong>About:</strong> {e.description}</div>}
      </div>

      <h2 className="el-subtitle">Candidates</h2>
      <ul className="el-candlist">
        {(e.candidates || []).map(c => {
          const name = [c.firstname, c.lastname].filter(Boolean).join(' ') || c.name || 'Unknown';
          return <li key={c._id} className="el-cand">{name}</li>;
        })}
      </ul>

      {isUpcoming && <div className="el-msg">Election not started</div>}
      {isEnded && (
        <div className="el-actions">
          <Link className="el-btn" to={`/elections/${e._id}/results`}>View Results</Link>
        </div>
      )}
      {isActive && (
        <div className="el-actions">
          <button
            className="el-btn el-btn--primary"
            disabled={alreadyVoted}
            onClick={handleVoteNow}
          >
            {alreadyVoted ? 'You already voted' : 'Vote Now'}
          </button>
        </div>
      )}
    </div>
  );
}
