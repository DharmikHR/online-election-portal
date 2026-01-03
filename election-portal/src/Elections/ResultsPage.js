
import React from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import './elections.css';

const API_BASE = process.env.REACT_APP_API_BASE || '';
const api = (p) => (API_BASE ? `${API_BASE}${p}` : p);

export default function VotePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [e, setE] = React.useState(null);
  const [selected, setSelected] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [msg, setMsg] = React.useState('');

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(api(`/api/elections/${id}`), { credentials: 'include' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) throw new Error(`Bad response ${res.status}`);
        const json = await res.json();
        if (alive) setE(json);
      } catch (e) {
        if (alive) setError(e.message || 'Failed to load election');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  const submit = async (ev) => {
    ev.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await fetch(api(`/api/elections/${id}/vote`), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId: selected })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || `Error ${res.status}`);
      setMsg('Vote successfully submitted');
    } catch (e) {
      setError(e.message || 'Failed to submit vote');
    }
  };

  if (loading) return <div className="el-wrap"><div className="el-msg">Loading…</div></div>;
  if (error)   return <div className="el-wrap"><div className="el-msg el-error">{error}</div></div>;
  if (!e)      return null;

  const now = Date.now();
  if (now < new Date(e.startDate).getTime()) {
    return (
      <div className="el-wrap">
        <h1 className="el-title">{e.title || 'Election'}</h1>
        <div className="el-msg">Election not started</div>
        <div className="el-actions"><Link className="el-btn" to={`/elections/${e._id}`}>Back</Link></div>
      </div>
    );
  }
  if (now > new Date(e.endDate).getTime()) {
    return (
      <div className="el-wrap">
        <h1 className="el-title">{e.title || 'Election'}</h1>
        <div className="el-actions">
          <Link className="el-btn el-btn--primary" to={`/elections/${e._id}/results`}>See Results</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="el-wrap">
      <button className="el-back" onClick={() => navigate(-1)}>← Back</button>
      <h1 className="el-title">Vote: {e.title || 'Election'}</h1>
      <form onSubmit={submit} className="el-voteform">
        <ul className="el-radio-list">
          {(e.candidates || []).map(c => {
            const name = [c.firstname, c.lastname].filter(Boolean).join(' ') || c.name || 'Unknown';
            return (
              <li key={c._id} className="el-radio-item">
                <label>
                  <input
                    type="radio"
                    name="candidate"
                    value={c._id}
                    checked={selected === c._id}
                    onChange={(ev) => setSelected(ev.target.value)}
                    required
                  />
                  <span>{name}</span>
                </label>
              </li>
            );
          })}
        </ul>

        {msg && <div className="el-msg el-success">{msg}</div>}
        {error && <div className="el-msg el-error">{error}</div>}

        <div className="el-actions">
          <button className="el-btn el-btn--primary" type="submit">Submit Vote</button>
        </div>
      </form>
    </div>
  );
}
