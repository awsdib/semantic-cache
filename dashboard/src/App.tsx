import { useState } from 'react';
import { UserMessage } from './components/UserMessage';
import { ServerMessage } from './components/ServerMessage';
import { ChatComposer } from './components/ChatComposer';

type Entry = {
  prompt: string; 
  at: string; 
  at1: string; 
  source: 'cache' | 'model';
  response: string; ms: number; score?: number; matched?: string;
  ttl?: number
};
type Stats = { hits: number; misses: number; total: number; hitRate: number | null, savedMs: number };

const fmtDuration = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)}ms`
  : ms < 60000 ? `${(ms / 1000).toFixed(1)}s`
  : `${(ms / 60000).toFixed(1)} min`;


export default function App() {
  const [busy, setBusy] = useState(false);
  const [feed, setFeed] = useState<Entry[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  async function ask(prompt: string) {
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
    } catch(e) {
      console.error(e);
    } finally { setBusy(false); }
  }

  const resetCache = async () => {
    const sure = window.confirm("Warning: This will clear the cache permeantely!")
    if(sure) {
      await (fetch("reset-cache", { method: "POST" }))
    }
  }

  return (
    <div style={{ maxWidth: 700, width: "30vw", margin: '2rem auto', fontFamily: 'system-ui',
      boxShadow: "0 1px 3px 0 #0000001a, 0 1px 2px -1px #0000001a",
      borderRadius: "8px",
     }}>
      <div style={{
          textAlign:"left", 
          padding: "10px 0", 
          background: "#f5f5f5", 
          color: "#fff", 
          borderRadius: "8px 8px 0 0",
          display: "flex",
        }}>
        <div style={{flexGrow: 1}}>  
          <h3 style={{margin: 0, padding: "0 10px", color: "#000"}}>Semantic Cache</h3>
          {stats && (
            <div style={{padding: "0 10px", fontSize: "12px", color: "#666", lineHeight: "1.5"}}>
              <p>hits {stats.hits} · misses {stats.misses} · hit rate{' '}
                {stats.hitRate == null ? '–' : `${(stats.hitRate * 100).toFixed(0)}%`}
              </p>
              <p><b>Saved {fmtDuration(stats.savedMs)}</b> of model time</p>
            </div>
          )}
        </div>
        <button style={{    
          height: "fit-content",
          borderRadius: "10px",
          border: "none",
          padding: "10px 20px",
          background: "#c7abab",
          marginRight: "10px"}} onClick={resetCache}>Reset Cache</button>
      </div>
      <div style={{padding: "20px 10px"}}>
        <div style={{ width: "100%", fontSize: "14px", color: "#000"}}>
          <div style={{
                bottom: 0,
                display: 'flex',
                flexDirection: 'column',
                padding: "10px 0"
            }}>
            {feed.map((e, i) => (
              <>
                <UserMessage key={`user-feed-item-${i}`} prompt={e.prompt} at={e.at} />
                <ServerMessage key={`server-feed-item-${i}`} 
                  response={e.response} 
                  at={e.at}
                  source={e.source.toUpperCase()} 
                  ms={e.ms} 
                  score={e.score?.toFixed(3) || undefined}
                  matched={e.matched}
                  ttl={e.ttl}
                />
              </>
            ))}
          </div>
        </div>
        <ChatComposer ask={ask} busy={busy} />
      </div>
    </div>
  );
}