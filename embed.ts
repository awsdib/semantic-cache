import { pipeline } from '@huggingface/transformers';

const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

async function embed(text: string): Promise<Float32Array> {
  const result = await embedder(text, { pooling: 'mean', normalize: true });
  return result.data as Float32Array;
}

function similarity(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += (a[i] ?? 1) * (b[i] ?? 1);
  return dot;
}

const prompts = [
  'how do I reverse a string in javascript?',
  'reverse string js',
  'best chocolate cake recipe',
];

const vectors = await Promise.all(prompts.map(embed));

for (let i = 0; i < prompts.length; i++)
  for (let j = i + 1; j < prompts.length; j++)
    console.log(`"${prompts[i]}" vs "${prompts[j]}" → ${similarity(vectors[i] as Float32Array, vectors[j] as Float32Array).toFixed(3)}`);