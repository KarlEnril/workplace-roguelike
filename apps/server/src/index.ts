import 'dotenv/config';
import Fastify from 'fastify';
import { llmRoutes } from './routes/llm';

const app = Fastify({ logger: true });

app.get('/health', async () => ({ ok: true, service: 'workplace-roguelike-server' }));

app.register(llmRoutes);

const port = Number(process.env.PORT ?? 8787);

app
  .listen({ port, host: '0.0.0.0' })
  .then(() => {
    console.log(`Server running at http://localhost:${port}`);
  })
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
