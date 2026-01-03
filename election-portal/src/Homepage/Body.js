import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import './body.css';
import bodyimg from '../assets/body-part1.png';
import pencil from '../assets/pencit.png';
import castvote from '../assets/castvote.png';
import candidate from '../assets/candidate.png';
import { Link, useNavigate } from 'react-router-dom';

/* ---------- API endpoints (define ONCE) ---------- */
// Leave API_BASE empty string to use CRA proxy; set REACT_APP_API_BASE for explicit backend URL.
const API_BASE = process.env.REACT_APP_API_BASE || '';
const NEWS_API = API_BASE ? `${API_BASE}/api/news/latest` : '/api/news/latest';
const UPCOMING_API = API_BASE ? `${API_BASE}/api/elections/upcoming` : '/api/elections/upcoming';

/* ---------- Reusable scroll animation wrapper ---------- */
const AnimatedSection = ({ children }) => {
  const controls = useAnimation();
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  useEffect(() => {
    if (inView) controls.start('visible');
  }, [controls, inView]);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={controls}
      variants={{ visible: { opacity: 1, y: 0 }, hidden: { opacity: 0, y: 50 } }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

function Body() {
  const navigate = useNavigate();

  // If you don't already have these, add them:
  const [elections, setElections] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");


  const [newsUpdatedAt, setNewsUpdatedAt] = React.useState("");


  // Upcoming elections
  const [upcoming, setUpcoming] = useState([]);
  const [loadingUpcoming, setLoadingUpcoming] = useState(true);
  const [errorUpcoming, setErrorUpcoming] = useState('');

  // News
  const [news, setNews] = React.useState([]);
  const [newsLoading, setNewsLoading] = React.useState(true);
  const [newsError, setNewsError] = React.useState('');
  const [newsFetchedAt, setNewsFetchedAt] = React.useState(null);

  // Fetch news (every 5 min)
  // === Fetch Latest News (add above useEffect calls) ===
  // === Fetch Latest News ===
  const fetchNews = React.useCallback(async () => {
    try {
      setNewsLoading(true);
      setNewsError('');
      const r = await fetch('/api/news/latest', { credentials: 'include' });
      const ct = r.headers.get('content-type') || '';
      if (!r.ok || !ct.includes('application/json')) {
        const txt = await r.text().catch(() => '');
        throw new Error(txt || `HTTP ${r.status}`);
      }
      const data = await r.json(); // { articles: [], fetchedAt }
      setNews(Array.isArray(data.articles) ? data.articles : []);
      setNewsFetchedAt(data.fetchedAt || new Date().toISOString());
    } catch (e) {
      setNews([]);
      setNewsError(e.message || 'Failed to load latest news');
    } finally {
      setNewsLoading(false);
    }
  }, []);



  const fetchUpcoming = React.useCallback(async () => {
    try {
      setLoadingUpcoming(true);
      setErrorUpcoming('');
      const res = await fetch(`${UPCOMING_API}?ts=${Date.now()}`, { credentials: 'include' });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        const text = await res.text();
        throw new Error(text || `Bad response: ${res.status}`);
      }
      const data = await res.json();
      setUpcoming(Array.isArray(data) ? data : []);
    } catch (e) {
      setUpcoming([]);
      setErrorUpcoming(e.message || 'Error loading upcoming elections');
    } finally {
      setLoadingUpcoming(false);
    }
  }, []);

  React.useEffect(() => {
    fetchUpcoming();
  }, [fetchUpcoming]);

  // === Load news on mount + refresh every 5 minutes ===
  React.useEffect(() => {
    fetchNews(); // initial
    const id = setInterval(fetchNews, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [fetchNews]);


  // Fetch Latest News on mount + refresh every 5 minutes
  useEffect(() => {
    fetchNews(); // initial load
    const id = setInterval(fetchNews, 5 * 60 * 1000); // 5 min
    return () => clearInterval(id);
  }, [fetchNews]);



  const isLiveByDates = (e) => {
    const now = Date.now();
    const s = e?.startDate ? new Date(e.startDate).getTime() : 0;
    const ed = e?.endDate ? new Date(e.endDate).getTime() : 0;
    return s && ed && now >= s && now <= ed;
  };

  const isEndedByDates = (e) => {
    const ed = e?.endDate ? new Date(e.endDate).getTime() : 0;
    return !!ed && Date.now() > ed;
  };

  // ✅ status takes precedence over dates
  const isLive = (e) => {
    if (e?.status === 'stopped') return false;
    if (e?.status === 'started' || e?.status === 'live') return true;
    return isLiveByDates(e);
  };

  const liveElections = React.useMemo(
    () => elections.filter(isLive),
    [elections]
  );
  const historyElections = React.useMemo(
    () => elections.filter(
      (e) => e?.status === 'completed' || e?.status === 'ended' || isEndedByDates(e)
    ),
    [elections]
  );

  // Minimal fetch that works for both public and admin views
  const fetchElections = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Try public endpoint first
      let res = await fetch("/api/public-elections/public", { credentials: "include" });
      if (!res.ok) throw new Error("public not ok");
      let data = await res.json();
      if (!Array.isArray(data)) data = [];
      setElections(data);
    } catch {
      try {
        // Fallback to admin list if public not available
        let res2 = await fetch("/api/admin/elections", { credentials: "include" });
        if (!res2.ok) throw new Error("admin not ok");
        let data2 = await res2.json();
        if (!Array.isArray(data2)) data2 = [];
        setElections(data2);
      } catch {
        setError("Could not load elections");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const t = setInterval(() => fetchUpcoming(), 5000);
    return () => clearInterval(t);
  }, [fetchUpcoming]);

  React.useEffect(() => {
    const onChange = () => fetchUpcoming();
    window.addEventListener('elections:changed', onChange);
    window.addEventListener('focus', onChange);
    const onVis = () => { if (!document.hidden) onChange(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('elections:changed', onChange);
      window.removeEventListener('focus', onChange);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [fetchUpcoming]);

  // helper: time ago
  const timeAgo = (iso) => {
    if (!iso) return '-';
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return '-';
    let s = Math.floor((Date.now() - t) / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`;
    return new Date(iso).toLocaleString();
  };

  // Fetch upcoming elections
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoadingUpcoming(true);
        const res = await fetch(UPCOMING_API, { credentials: 'include' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) {
          const text = await res.text();
          throw new Error(text || `Bad response: ${res.status}`);
        }
        const data = await res.json();
        if (alive) setUpcoming(Array.isArray(data) ? data : []);
      } catch (e) {
        if (alive) setErrorUpcoming(e.message || 'Error loading upcoming elections');
      } finally {
        if (alive) setLoadingUpcoming(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const fmtDate = (d) => {
    if (!d) return '-';
    const x = new Date(d);
    return Number.isNaN(x.getTime()) ? '-' : x.toLocaleDateString();
  };
  const positionLabel = (e) =>
    Array.isArray(e?.positions) && e.positions.length
      ? e.positions.map(p => p?.description).filter(Boolean).join(', ')
      : '—';
  const candidateCount = (e) => Array.isArray(e?.candidates) ? e.candidates.length : 0;

  // status takes precedence over dates
  const statusOf = (e) => {
    // explicit status wins when present
    if (e?.status === 'completed' || e?.status === 'stopped' || e?.status === 'ended') return 'ended';
    if (e?.status === 'live' || e?.status === 'started' || e?.status === 'active') return 'live';

    // fallback to dates only if status missing
    const now = new Date();
    const s = e?.startDate ? new Date(e.startDate) : null;
    const ed = e?.endDate ? new Date(e.endDate) : null;
    if (s && ed && now >= s && now <= ed) return 'live';
    if (s && now < s) return 'scheduled';
    return 'ended';
  };

  const statusText = (st) =>
    st === 'live' ? 'Live' : st === 'scheduled' ? 'Scheduled' : 'Ended';


  const StatusBadge = ({ e }) => {
    const live =
      e?.status === 'live' || e?.status === 'started' || (
        e?.status == null && // fallback to dates if status missing
        (() => {
          const now = Date.now();
          const s = e?.startDate ? new Date(e.startDate).getTime() : 0;
          const ed = e?.endDate ? new Date(e.endDate).getTime() : 0;
          return s && ed && now >= s && now <= ed;
        })()
      );

    const ended =
      e?.status === 'ended' || e?.status === 'stopped' ||
      (() => {
        const ed = e?.endDate ? new Date(e.endDate).getTime() : 0;
        return !!ed && Date.now() > ed;
      })();

    let label = 'Scheduled';
    let cls = 'bg-indigo-600/10 text-indigo-700 border border-indigo-600/20';
    if (live) {
      label = 'LIVE';
      cls = 'bg-green-600/10 text-green-700 border border-green-600/20';
    } else if (ended) {
      label = 'ENDED';
      cls = 'bg-gray-600/10 text-gray-700 border border-gray-600/20';
    }
    return <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full ${cls}`}>{label}</span>;
  };


  // --- Lightweight Toasts (no extra deps) ---
  const ToastHost = () => {
    const [toasts, setToasts] = React.useState([]);
    React.useEffect(() => {
      const onShow = (e) => {
        const { message, type = 'info' } = e.detail || {};
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 2500);
      };
      window.addEventListener('toast:show', onShow);
      return () => window.removeEventListener('toast:show', onShow);
    }, []);
    return (
      <div className="fixed top-4 right-4 z-[1000] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2 rounded-lg shadow text-white ${t.type === 'success'
              ? 'bg-emerald-600'
              : t.type === 'error'
                ? 'bg-rose-600'
                : 'bg-slate-800'
              }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    );
  };

  const showToast = (message, type = 'info') => {
    window.dispatchEvent(new CustomEvent('toast:show', { detail: { message, type } }));
  };



  return (
    <section id='home' className='body'>
      <ToastHost />
      <AnimatedSection>
        <section className='part1'>
          <div className=' body1 col-6'>
            <div className='punchline'>
              <p>Your Voice,</p>
              <p>Your Vote</p>
            </div>
            <div className='description'>
              <p>Participate in secure and transprant online election</p>
            </div>
            <div className='vote-btn'>
              <button onClick={() => {
                const el = document.getElementById('upcoming-elections');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  // Fallback: update URL with hash so a refresh lands at the right spot
                  navigate('/#upcoming');
                }
              }}>vote now</button>
            </div>
          </div>
          <div className='bodyimg col-6'>
            <img src={bodyimg} alt="Vote illustration" />
          </div>
        </section>
      </AnimatedSection>

      <AnimatedSection>
        <section className='part2'>
          <p id='title'>How it Works</p>
          <div className='body-conatiner'>
            <Link to="/register" className="col-3 box" aria-label="Go to registration page">
              <div>
                <img className="body-img" src={pencil} alt="Sign up" />
                <div className="head">
                  <p>Sign up</p>
                </div>
                <div className="text">
                  <p>Create an account to get started</p>
                </div>
              </div>
            </Link>

            <Link to="/candidates" className='col-3 box' aria-label="Go to candidates page">
              <div>
                <img className='body-img' src={candidate} alt="Select candidate" />
                <div className='head'><p>Select candidate</p></div>
                <div className='text'><p>Browse and review candidate profiles</p></div>
              </div>
            </Link>
            <Link to="/how-to-vote" className='col-3 box' aria-label="Open How to Vote guide">
              <div>
                <img className='body-img' src={castvote} alt="How to vote" />
                <div className='head'><p>How to vote</p></div>
                <div className='text'><p>Vote with confidence and get immediate verification</p></div>
              </div>
            </Link>
          </div>
        </section>
      </AnimatedSection>

      <AnimatedSection>
       <section className="part3">
  <div className="news-wrap">
    <p id="title">Latest News</p>

    <div className="part3-toolbar">
      <small className="muted">
        {newsFetchedAt ? `Updated: ${new Date(newsFetchedAt).toLocaleTimeString()}` : ''}
      </small>
      {/* <button className="ln-refresh" onClick={fetchNews}>Refresh</button> */}
    </div>

    <div className="latne-grid">
      {/* Loading skeletons */}
      {newsLoading && (
        <>
          {[...Array(8)].map((_, i) => (
            <article className="letne-card is-skeleton" key={`sk-${i}`}>
              <div className="letne-thumb letne-thumb--placeholder" />
              <div className="letne-content">
                <h4 className="letne-title"><span className="sk-line" /></h4>
                <div className="letne-meta"><span className="sk-line short" /></div>
              </div>
              <div className="letne-footer"><span className="sk-line short" /></div>
            </article>
          ))}
        </>
      )}

      {/* Error */}
      {!newsLoading && newsError && (
        <article className="letne-card letne-card--message error">
          <div className="letne-content">
            <h4 className="letne-title">Couldn’t load news</h4>
            <div className="letne-meta">{newsError}</div>
          </div>
          <div className="letne-footer">
            <button className="ln-refresh" onClick={fetchNews}>Try again</button>
          </div>
        </article>
      )}

      {/* Empty */}
      {!newsLoading && !newsError && news.length === 0 && (
        <article className="letne-card letne-card--message">
          <div className="letne-content">
            <h4 className="letne-title">No news right now.</h4>
            <div className="letne-meta">Please check back shortly.</div>
          </div>
        </article>
      )}

      {/* Articles */}
      {!newsLoading && !newsError && news.length > 0 && news.map(a => (
        <article className="letne-card" key={a.id}>
          {a.imageUrl ? (
            <div className="letne-thumb">
              <img
                src={a.imageUrl}
                alt={a.title}
                loading="lazy"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            </div>
          ) : (
            <div className="letne-thumb letne-thumb--placeholder" />
          )}
          <div className="letne-content">
            <h4 className="letne-title">
              <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
            </h4>
            <div className="letne-meta">
              {a.sourceName || '—'} &nbsp;•&nbsp; {new Date(a.publishedAt || Date.now()).toLocaleDateString()}
            </div>
          </div>
          <div className="letne-footer">
            <a className="letne-link" href={a.url} target="_blank" rel="noopener noreferrer">
              Read full story →
            </a>
          </div>
        </article>
      ))}
    </div>
  </div>
</section>




      </AnimatedSection>

      <AnimatedSection>
        {/* ===== Part 4: Upcoming Elections ===== */}
        <section id="upcoming-elections" className="part4 ue">
          <header className="ue__header">
            <h2 className="ue__title">Upcoming Elections</h2>
            <p className="ue__subtitle">Stay informed about what’s next and review details with one click.</p>
          </header>

          {loadingUpcoming && (
            <div className="ue__grid">
              {[...Array(3)].map((_, i) => <div key={i} className="ue-card ue-card--skeleton" aria-hidden="true" />)}
            </div>
          )}

          {!loadingUpcoming && errorUpcoming && (
            <div className="ue__msg ue__msg--error">{errorUpcoming}</div>
          )}

          {!loadingUpcoming && !errorUpcoming && upcoming.length === 0 && (
            <div className="ue__msg ue__msg--empty">No upcoming elections yet.</div>
          )}

          {!loadingUpcoming && !errorUpcoming && upcoming.length > 0 && (
            <div className="ue__grid">
              {upcoming.filter(e => statusOf(e) !== 'ended').map(e => {
                const st = statusOf(e);
                return (
                  <button
                    key={e._id}
                    type="button"
                    className="ue-card"
                    onClick={() => navigate(`/elections/${e._id}`)}
                    aria-label={`View election ${e.title || 'Election'}`}
                  >
                    <div className="ue-card__badge ue-badge ue-badge--" data-state={st}>
                      {statusText(st)}
                    </div>

                    <h3 className="ue-card__title">{e.title || 'Untitled Election'}</h3>
                    <p className="ue-card__subtitle">{positionLabel(e)}</p>

                    <div className="ue-card__chips">
                      <span className="ue-chip"><strong>Starts</strong> {fmtDate(e.startDate)}</span>
                      <span className="ue-chip"><strong>Ends</strong> {fmtDate(e.endDate)}</span>
                      <span className="ue-chip"><strong>Candidates</strong> {candidateCount(e)}</span>
                    </div>

                    <div className="ue-card__cta">View details →</div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </AnimatedSection>

      {/* <AnimatedSection>
        <section className=" part5 latest-news">
          <div className="section-header">
            <h2>Latest News</h2>
            <div className="actions">
              <small className="muted">
                {newsUpdatedAt ? `Updated: ${new Date(newsUpdatedAt).toLocaleTimeString()}` : ""}
              </small>
              <button onClick={fetchNews}>Refresh</button>
            </div>
          </div>

          {newsLoading ? (
            <div className="muted">Loading…</div>
          ) : newsError ? (
            <div className="error">{newsError}</div>
          ) : news.length === 0 ? (
            <div className="muted">No news found.</div>
          ) : (
            <ul className="news-list">
              {news.map((a) => (
                <li key={a.id}>
                  <a href={a.url} target="_blank" rel="noreferrer">
                    {a.title}
                  </a>
                  {a.sourceName ? <span className="source"> · {a.sourceName}</span> : null}
                </li>
              ))}
            </ul>
          )}
        </section>

      </AnimatedSection> */}

    </section>
  );
}

export default Body;
