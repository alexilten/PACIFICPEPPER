import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { GET as buoyGET } from './server/buoy';
import { GET as rateGET } from './server/rate';

/** Runs the server/ handlers at /api while developing and previewing. */
const api = (): Plugin => {
  const answer = (get: () => Promise<Response>): Connect.NextHandleFunction => async (_q, res) => { const r = await get(); res.statusCode = r.status; r.headers.forEach((v, k) => res.setHeader(k, v)); res.end(await r.text()); };
  const mount = (m: Connect.Server) => { m.use('/api/buoy', answer(buoyGET)); m.use('/api/rate', answer(rateGET)); };
  return { name: 'api', configureServer(s) { mount(s.middlewares); }, configurePreviewServer(s) { mount(s.middlewares); } };
};

export default defineConfig({
  plugins: [react(), api()],
  server: {
    // Serve the packed terrain as plain bytes: the app inflates it itself.
    headers: { 'Cache-Control': 'no-cache' },
  },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
