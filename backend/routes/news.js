const express = require('express');
const router = express.Router();
const axios = require('axios');

const NEWSAPI_KEY = process.env.NEWSAPI_KEY;
const TOP_URL = 'https://newsapi.org/v2/top-headlines';
const EVERYTHING_URL = 'https://newsapi.org/v2/everything';

// simple in-memory cache
let cache = { key: '', data: null, expires: 0 };
const ttlMsSuccess = 10 * 60 * 1000; // 10m when we have articles
const ttlMsEmpty   = 60 * 1000;      // 1m when empty (retry soon)

/** Normalize NewsAPI article to our frontend shape */
function normalize(articles) {
  return (articles || []).map((a, idx) => ({
    id: `${a.source?.id || 'src'}-${a.url || idx}`,
    title: a.title || 'Untitled',
    url: a.url,
    sourceName: a.source?.name || '',
    publishedAt: a.publishedAt || new Date().toISOString(),
    imageUrl: a.urlToImage || ''
  }));
}

function keyFrom({ country, category, q, pageSize }) {
  return [country || '', category || '', q || '', pageSize || ''].join('|');
}

async function newsapiGET(url, params) {
  const { data } = await axios.get(url, {
    params,
    headers: { 'X-Api-Key': NEWSAPI_KEY },
    timeout: 8000
  });
  if (!data || data.status !== 'ok') {
    throw new Error(data?.message || 'News provider error');
  }
  return data.articles || [];
}


router.get('/latest', async (req, res) => {
  try {
    if (!NEWSAPI_KEY) {
      return res.status(500).json({ message: 'NEWSAPI_KEY missing in server environment' });
    }

    const country  = (req.query.country  || process.env.NEWSAPI_COUNTRY  || 'in').toLowerCase();
    const category = (req.query.category || process.env.NEWSAPI_CATEGORY || '').toLowerCase();
    const q        =  req.query.q        || process.env.NEWSAPI_QUERY    || '';
    const pageSize = Math.min(Number(req.query.pageSize || process.env.NEWSAPI_PAGESIZE || 8), 20);

    const cacheKey = keyFrom({ country, category, q, pageSize });
    const now = Date.now();
    if (cache.data && cache.key === cacheKey && cache.expires > now) {
      return res.json(cache.data);
    }

    let articles = [];

    // 1) Try top-headlines with country + (optional) category + (optional) q
    try {
      const p = { country, pageSize };
      if (category) p.category = category;
      if (q) p.q = q;
      articles = await newsapiGET(TOP_URL, p);
    } catch (e) {
      // swallow; we’ll fallback
      console.warn('[news] top-headlines (country+category) failed:', e.message);
    }

    // 2) If empty, try top-headlines with country only
    if (!articles.length) {
      try {
        articles = await newsapiGET(TOP_URL, { country, pageSize });
      } catch (e) {
        console.warn('[news] top-headlines (country only) failed:', e.message);
      }
    }

    // 3) If still empty, try top-headlines with language=en (global)
    if (!articles.length) {
      try {
        articles = await newsapiGET(TOP_URL, { language: 'en', pageSize });
      } catch (e) {
        console.warn('[news] top-headlines (language=en) failed:', e.message);
      }
    }

    // 4) If still empty, use `everything` with a broad election query
    if (!articles.length) {
      try {
        const query = q || 'election OR voting OR poll';
        articles = await newsapiGET(EVERYTHING_URL, {
          q: query,
          language: 'en',
          sortBy: 'publishedAt',
          pageSize
        });
      } catch (e) {
        console.warn('[news] everything fallback failed:', e.message);
      }
    }

    const payload = {
      articles: normalize(articles),
      fetchedAt: new Date().toISOString()
    };

    // cache: success longer, empty shorter (so it retries soon)
    cache = {
      key: cacheKey,
      data: payload,
      expires: now + (payload.articles.length ? ttlMsSuccess : ttlMsEmpty)
    };

    return res.json(payload);
  } catch (err) {
    console.error('[news] latest error:', err?.response?.data || err.message || err);
    return res.status(502).json({ message: 'Failed to fetch news from provider' });
  }
});

module.exports = router;
