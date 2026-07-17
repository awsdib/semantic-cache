import { useState } from 'react';

type Entry = {
  prompt: string; at: string; source: 'cache' | 'model';
  response: string; ms: number; score?: number; matched?: string;
  ttl?: number
};
type Stats = { hits: number; misses: number; total: number; hitRate: number | null, savedMs: number };

const fmtDuration = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)}ms`
  : ms < 60000 ? `${(ms / 1000).toFixed(1)}s`
  : `${(ms / 60000).toFixed(1)} min`;

const fmtTtl = (s: number) =>
  s < 0 ? 'never' : s < 60 ? `${s}s` : s < 3600 ? `${Math.round(s / 60)}m` : `${Math.round(s / 3600)}h`;

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [feed, setFeed] = useState<Entry[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || busy) return;
    setBusy(true);
    try {
      const res = await fetch('/ask', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setFeed(f => [{ ...data, prompt, at: new Date().toLocaleTimeString() }, ...f]);
      setStats(await (await fetch('/stats')).json());
      setPrompt('');
    } finally { setBusy(false); }
  }

  const resetCache = async () => {
    const sure = window.confirm("Warning: This will clear the cache permeantely!")
    if(sure) {
      await (fetch("reset-cache", { method: "POST" }))
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: '2rem auto', fontFamily: 'system-ui' }}>
      <h1>Semantic Cache</h1>
      <form onSubmit={ask} style={{ display: 'flex', gap: 8 }}>
        <input value={prompt} onChange={e => setPrompt(e.target.value)}
               placeholder="ask something…" style={{ flex: 1, padding: 8 }} />
        <button disabled={busy}>{busy ? 'thinking…' : 'Ask'}</button>
      </form>
      {stats && (
        <>
        <p>hits {stats.hits} · misses {stats.misses} · hit rate{' '}
          {stats.hitRate == null ? '–' : `${(stats.hitRate * 100).toFixed(0)}%`}
          {' · '}<b>Saved {fmtDuration(stats.savedMs)}</b> of model time</p>
          <button onClick={resetCache}>Reset Cache</button>
        </>
      )}
      {feed.map((e, i) => (
        <div key={i} style={{
          borderLeft: `6px solid ${e.source === 'cache' ? 'seagreen' : 'darkorange'}`,
          background: '#f6f6f6', padding: 12, marginTop: 10 }}>
          <b>{e.prompt}</b> <small>{e.at} · {e.source.toUpperCase()} · {e.ms}ms
            {e.score !== undefined && ` · score ${e.score.toFixed(3)}`}</small>
          {e.matched && <div><small>matched: “{e.matched}”</small><small>{e.ttl !== undefined && ` · expires in ${fmtTtl(e.ttl)}`}</small></div>}
          <div>{e.response}</div>
        </div>
      ))}
    </div>
  );
}