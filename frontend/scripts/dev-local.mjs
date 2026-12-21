// Servidor de desarrollo local: Vite + los handlers de /api en un mismo puerto,
// sin necesitar un proyecto de Vercel. Uso: npm run dev:local
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createServer as createVite } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
process.chdir(root);
process.loadEnvFile('.env');

const PORT = Number(process.env.PORT) || 5173;
const RUTAS = ['auth', 'categories', 'config', 'materials', 'products'];
const handlers = Object.fromEntries(await Promise.all(
  RUTAS.map(async (r) => [r, (await import(`../api/${r}.js`)).default]),
));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return vite.middlewares(req, res);

  // Los mismos agregados que hace Vercel sobre req/res.
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
    return res;
  };

  const ruta = url.pathname.slice(5).replace(/\/$/, '');
  if (!Object.hasOwn(handlers, ruta)) return res.status(404).json({ error: 'Ruta no encontrada.' });

  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    req.query = Object.fromEntries(url.searchParams);
    req.body = Buffer.concat(chunks).toString('utf8');
    await handlers[ruta](req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.status(500).json({ error: 'Error del servidor.' });
  }
});

const vite = await createVite({
  root,
  appType: 'spa',
  server: { middlewareMode: true, hmr: { server } },
});

server.listen(PORT, 'localhost', () => console.log(`Tienda + API: http://localhost:${PORT}`));
