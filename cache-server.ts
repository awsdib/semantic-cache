import express from 'express';
import { ensureIndex, lookup, redis, store } from './cache.js';

const MODEL_URL = process.env.MODEL_URL ?? 'http://localhost:4000';
const app = express();
app.use(express.static("public"));
app.use(express.json());

app.post('/reset-cache', async (_req, res) => {
  const keys = await redis.keys('cache:*');
  if (keys.length) await redis.unlink(keys);
  await redis.del(['stats:hits', 'stats:misses', 'stats:saved_ms']);
  res.json({ cleared: keys.length });
});

app.get('/stats', async (_req, res) => {
  let [hits, misses, savedMs] = (await redis.mGet(['stats:hits', 'stats:misses', 'stats:saved_ms']))
    .map(v => Number(v ?? 0));
  if(!hits) hits = 0
  if(!misses) misses = 0

  const total = Math.max(hits + misses, 1);
  res.json({ hits, misses, total: (hits + misses) == 0 ? 0 : total, hitRate: total ? +(hits / total).toFixed(3) : null, savedMs});
});

app.post('/ask', async (req, res) => {
  const { prompt } = req.body;
  const t0 = performance.now();

  const cached = await lookup(prompt);
  if (cached.hit) {
    await redis.incr('stats:hits');
    
    const ms = Math.round(performance.now() - t0)
    redis.incrByFloat('stats:saved_ms', 2500 - ms)

    return res.json({ source: 'cache', matched: cached.matched, score: cached.score,
        response: cached.response, ms });
  }

  await redis.incr('stats:misses');
  const modelRes = await fetch(`${MODEL_URL}/generate`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  const { response } = await modelRes.json() as { response: string };
  await store(prompt, response);

  res.json({ source: 'model', nearestScore: cached.score ?? null,
             response, ms: Math.round(performance.now() - t0) });
});

await ensureIndex();
app.listen(3000, () => console.log('semantic-cache listening on :3000'));