import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './candidates.css';

const API_BASE = process.env.REACT_APP_API_BASE || '';
const api = (p) => (API_BASE ? `${API_BASE}${p}` : p);

export default function CandidateListPage() {
  const navigate = useNavigate();

  const [candidates, setCandidates] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [selected, setSelected] = React.useState(null); // modal details
  const [q, setQ] = React.useState(''); // quick search

  const getName = (c) =>
    [c?.firstname, c?.lastname].filter(Boolean).join(' ').trim() ||
    c?.fullname ||
    c?.name ||
    'Unknown';

  const getParty = (c) =>
    c?.party ||
    c?.partyName ||
    c?.position?.description ||
    'Independent';

  const getPhoto = (c) =>
    c?.photo || c?.avatar || c?.imageUrl || c?.profilePic || '';

  const getIntro = (c) => {
    const txt = c?.platform || c?.manifesto || c?.bio || '';
    // turn a long string into a short intro
    if (Array.isArray(txt)) return txt.filter(Boolean).slice(0, 3).join(' • ');
    return String(txt).split(/[\.\n•-]/).map(s => s.trim()).filter(Boolean).slice(0, 3).join(' • ');
  };

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setError('');

        // Try admin candidates (most complete). If protected, fall back to upcoming elections.
        let res = await fetch(api('/api/admin/candidates'), { credentials: 'include' });
        let data;

        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json')) {
          data = await res.json();
        } else {
          // Fallback: flatten candidates from upcoming elections (names + ids)
          const r2 = await fetch(api('/api/elections/upcoming'), { credentials: 'include' });
          const j2 = await r2.json().catch(() => []);
          const arr = Array.isArray(j2) ? j2 : [];
          const map = new Map();
          arr.forEach(e => (e.candidates || []).forEach(c => {
            const id = c?._id || c?.id || c;
            map.set(String(id), c);
          }));
          data = Array.from(map.values());
        }

        if (alive) setCandidates(Array.isArray(data) ? data : (data?.candidates || []));
      } catch (e) {
        if (alive) setError(e.message || 'Failed to load candidates');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const filtered = candidates.filter(c => {
    const hay = `${getName(c)} ${getParty(c)} ${getIntro(c)}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  return (
    <div className="cand-wrap">
      {/* Top actions */}
      <div className="cand-top">
        <button className="cand-back" onClick={() => navigate(-1)}>← Back</button>
        <Link className="cand-home" to="/">Home</Link>
      </div>

      <header className="cand-header">
        <h1 className="cand-title">Candidates</h1>
        <p className="cand-sub">Browse the candidates and review key info before you vote.</p>
        <input
          className="cand-search"
          type="search"
          placeholder="Search by name or party…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search candidates"
        />
      </header>

      {/* Grid */}
      {loading && <div className="cand-msg">Loading candidates…</div>}
      {error && !loading && <div className="cand-msg cand-msg--error">{error}</div>}

      {!loading && !error && filtered.length === 0 && (
        <div className="cand-msg">No candidates found.</div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="cand-grid">
          {filtered.map((c) => {
            const name = getName(c);
            const party = getParty(c);
            const photo = getPhoto(c);
            const intro = getIntro(c);
            const key = c?._id || c?.id || `${name}-${party}`;

            return (
              <button
                key={key}
                className="cand-card"
                onClick={() => setSelected(c)}
                aria-label={`Open ${name} details`}
              >
                <div className="cand-photoWrap">
                  {photo ? (
                    <img className="cand-photo" src={photo} alt={`${name} photo`} />
                  ) : (
                    <div className="cand-photo cand-photo--placeholder" aria-hidden />
                  )}
                </div>
                <div className="cand-body">
                  <h3 className="cand-name">{name}</h3>
                  <div className="cand-party">{party}</div>
                  {intro && <div className="cand-intro">{intro}</div>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Modal detail */}
      {selected && (
        <div className="cand-modal" onClick={() => setSelected(null)}>
          <div className="cand-modal__panel" onClick={(e) => e.stopPropagation()}>
            <button className="cand-modal__close" onClick={() => setSelected(null)} aria-label="Close">×</button>

            <div className="cand-modal__head">
              {getPhoto(selected) ? (
                <img className="cand-modal__photo" src={getPhoto(selected)} alt={`${getName(selected)} photo`} />
              ) : (
                <div className="cand-modal__photo cand-photo--placeholder" aria-hidden />
              )}
              <div>
                <h2 className="cand-modal__name">{getName(selected)}</h2>
                <div className="cand-modal__party">{getParty(selected)}</div>
              </div>
            </div>

            <div className="cand-modal__body">
              {/* Only essential info for citizens */}
              {selected?.experience && (
                <div className="cand-section">
                  <div className="cand-section__title">Experience</div>
                  <div className="cand-section__content">{String(selected.experience).split('\n').slice(0, 5).join(' • ')}</div>
                </div>
              )}

              {!!(selected?.platform || selected?.manifesto) && (
                <div className="cand-section">
                  <div className="cand-section__title">Key Points</div>
                  <ul className="cand-list">
                    {(Array.isArray(selected.manifesto) ? selected.manifesto : String(selected.platform || selected.manifesto || '')
                      .split(/[\.\n•-]/)
                      .map(s => s.trim())
                    )
                      .filter(Boolean)
                      .slice(0, 5)
                      .map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              )}
            </div>

            <div className="cand-modal__actions">
              <button className="cand-btn" onClick={() => setSelected(null)}>Close</button>
              <Link className="cand-btn cand-btn--primary" to="/">Go to Home</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
