import express from 'express';

const app = express();
app.use(express.json());

app.post('/generate', async (req, res) => {
  const { prompt } = req.body;
  await new Promise(r => setTimeout(r, 2000 + Math.random() * 1000)); // pretend to think
  res.json({ response: `Profound mock wisdom about: "${prompt}"` });
});

app.listen(4000, () => console.log('mock-ai-model listening on :4000'));