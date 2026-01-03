import React from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import './vote.css'; // ← add this import

const API_BASE = process.env.REACT_APP_API_BASE || '';
const api = (p) => (API_BASE ? `${API_BASE}${p}` : p);

export default function VotePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [election, setElection] = React.useState(null);
  const [selected, setSelected] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [msg, setMsg] = React.useState('');

  const fmt = (d) => (d ? new Date(d).toLocaleString() : '-');
  const getName = (c) => {
    const n = [c?.firstname, c?.lastname].filter(Boolean).join(' ').trim();
    return n || c?.name || 'Unknown';
  };
  const getPhoto = (c) => c?.photo || c?.avatar || c?.imageUrl || c?.profilePic || '';

  React.useEffect(() => {
    const token = sessionStorage.getItem('authToken');
    if (!token) {
      navigate('/login', {
        state: { msg: 'Please login first', returnTo: `/elections/${id}/vote` }
      });
    }
  }, [id, navigate]);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setError('');
        setLoading(true);
        const res = await fetch(api(`/api/elections/${id}`), { credentials: 'include' });
        const ct = res.headers.get('content-type') || '';
        const text = await res.text();
        if (!ct.includes('application/json')) throw new Error(`Non-JSON response (${res.status})`);
        const json = JSON.parse(text);
        if (!res.ok) throw new Error(json.message || `HTTP ${res.status}`);
        if (!Array.isArray(json.candidates)) throw new Error('Malformed election payload: candidates[] missing');
        if (alive) setElection(json);
      } catch (e) {
        if (alive) setError(e.message || 'Failed to load election');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  if (loading) return <div className="vp-wrap"><div className="vp-msg">Loading election…</div></div>;
  if (error) return <div className="vp-wrap"><div className="vp-msg vp-msg--error">{error}</div></div>;
  if (!election) return null;

  const now = Date.now();
  const s = election.startDate ? new Date(election.startDate).getTime() : 0;
  const ed = election.endDate ? new Date(election.endDate).getTime() : 0;
  const isUpcoming = now < s;
  const isEnded = now > ed;

  if (isUpcoming) {
    return (
      <div className="vp-wrap">
        <div className="vp-topbar">
          <button className="vp-back" onClick={() => navigate(-1)}>← Back</button>
          <h1 className="vp-title">{election.title || 'Election'}</h1>
        </div>
        <div className="vp-card">
          <div className="vp-meta">
            <div><strong>Positions:</strong> {(election.positions || []).map(p => p?.description).filter(Boolean).join(', ') || '—'}</div>
            <div><strong>Start:</strong> {fmt(election.startDate)}</div>
            <div><strong>End:</strong> {fmt(election.endDate)}</div>
          </div>
          <div className="vp-msg">Election not started.</div>
          <div className="vp-actions">
            <Link className="vp-btn" to={`/elections/${election._id}`}>Back</Link>
          </div>
        </div>
      </div>
    );
  }
  if (isEnded) {
    return (
      <div className="vp-wrap">
        <div className="vp-topbar">
          <button className="vp-back" onClick={() => navigate(-1)}>← Back</button>
          <h1 className="vp-title">{election.title || 'Election'}</h1>
        </div>
        <div className="vp-card">
          <div className="vp-meta">
            <div><strong>Positions:</strong> {(election.positions || []).map(p => p?.description).filter(Boolean).join(', ') || '—'}</div>
            <div><strong>Start:</strong> {fmt(election.startDate)}</div>
            <div><strong>End:</strong> {fmt(election.endDate)}</div>
          </div>
          <div className="vp-actions">
            <Link className="vp-btn vp-btn--primary" to={`/elections/${election._id}/results`}>See Results</Link>
          </div>
        </div>
      </div>
    );
  }

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setError(''); setMsg('');
    try {
      const res = await fetch(api(`/api/elections/${election._id}/vote`), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId: selected })
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || `HTTP ${res.status}`);
      const cand = (election?.candidates || []).find(c => String(c._id) === String(selected));
      const candName = [cand?.firstname, cand?.lastname].filter(Boolean).join(' ') || cand?.name || 'selected candidate';
      alert(`Your vote has been cast for ${candName}.`);
      navigate('/');  // go to Home
      return;
    } catch (e) {
      setError(e.message || 'Failed to submit vote');
    }
  };

  return (
    <div className="vp-wrap">
      {/* top bar */}
      <div className="vp-topbar">
        <button className="vp-back" onClick={() => navigate(-1)}>← Back</button>
        <h1 className="vp-title">Vote: {election.title || 'Election'}</h1>
      </div>

      {/* election meta */}
      <div className="vp-card">
        <div className="vp-meta">
          <div><strong>Positions:</strong> {(election.positions || []).map(p => p?.description).filter(Boolean).join(', ') || '—'}</div>
          <div><strong>Start:</strong> {fmt(election.startDate)}</div>
          <div><strong>End:</strong> {fmt(election.endDate)}</div>
        </div>
      </div>

      {/* voting form */}
      <form onSubmit={onSubmit} className="vp-card">
        <h2 className="vp-subtitle">Candidates</h2>
        <ul className="vp-list">
          {(election.candidates || []).map((c, idx) => {
            const cid =
              (c && (c._id || c.id || c.candidateId)) ? String(c._id || c.id || c.candidateId) : '';

            const name = [c?.firstname, c?.lastname].filter(Boolean).join(' ').trim() || c?.name || 'Unknown';
            const photo = c?.photo || c?.avatar || c?.imageUrl || c?.profilePic || '';
            const noId = !cid;

            return (
              <li key={cid || `cand-${idx}`}>
                <label className="vp-row" title={noId ? 'Candidate id missing' : ''}>
                  <input
                    type="radio"
                    name="candidate"
                    value={cid}
                    checked={selected === cid}
                    onChange={(e) => setSelected(e.target.value)}
                    className="vp-radio"
                    required
                    disabled={noId}
                  />
                  {photo
                    ? <img className="vp-avatar" src={photo} alt={name} />
                    : <div className="vp-avatar vp-avatar--placeholder">{name.charAt(0).toUpperCase()}</div>}
                  <span className="vp-name">{name}</span>
                </label>
              </li>
            );
          })}
        </ul>



        {msg && <div className="vp-alert vp-alert--success">{msg}</div>}
        {error && <div className="vp-alert vp-alert--error">{error}</div>}

        <div className="vp-actions">
          <button type="submit" disabled={!selected} className="vp-btn vp-btn--primary">Submit Vote</button>
        </div>
      </form>
    </div>
  );
}
