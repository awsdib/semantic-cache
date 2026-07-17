import { createClient, SchemaFieldTypes, VectorAlgorithms } from 'redis';
import { pipeline } from '@huggingface/transformers';
import { createHash } from 'node:crypto';

const TTL_CACHE_POPULAR_PROMPT = 60 * 60 * 24

export const redis = createClient({ url: process.env.REDIS_URL ?? 'redis://localhost:6379' });
await redis.connect();

const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

export async function embed(text: string): Promise<Buffer> {
  const result = await embedder(text, { pooling: 'mean', normalize: true });
  return Buffer.from((result.data as Float32Array).buffer);
}

const INDEX = 'idx:cache';
const PREFIX = 'cache:';

export async function ensureIndex() {
  try {
    await redis.ft.create(INDEX, {
      embedding: {
        type: SchemaFieldTypes.VECTOR,
        ALGORITHM: VectorAlgorithms.FLAT,
        TYPE: 'FLOAT32',
        DIM: 384,
        DISTANCE_METRIC: 'COSINE',
      },
    }, { ON: 'HASH', PREFIX });
  } catch (e: any) {
    if (!String(e.message).includes('Index already exists')) throw e;
  }
}

export async function store(prompt: string, response: string, ttlSeconds: number = TTL_CACHE_POPULAR_PROMPT) {
  const key = PREFIX + createHash('sha1').update(prompt).digest('hex');
  await redis.hSet(key, { prompt, response, embedding: await embed(prompt) });
  await redis.expire(key, ttlSeconds);
}

export async function lookup(prompt: string, threshold = 0.15) {
  const vec = await embed(prompt);
  const res = await redis.ft.search(INDEX, '*=>[KNN 1 @embedding $vec AS score]', {
    PARAMS: { vec },
    SORTBY: 'score',
    DIALECT: 2,
    RETURN: ['prompt', 'response', 'score'],
  });
  const doc = res.documents[0];
  if (!doc) return { hit: false as const };
  
  redis.expire(doc.id, TTL_CACHE_POPULAR_PROMPT)

  const score = Number(doc.value.score);
  if (score <= threshold)
    return { hit: true as const, score, matched: doc.value.prompt, response: doc.value.response };
  return { hit: false as const, score };
}

await ensureIndex();
