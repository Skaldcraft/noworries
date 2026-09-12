import express from 'express';
import { securityHeaders } from './middleware/securityHeaders.js';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.set('trust proxy', 1);
app.use(securityHeaders);

app.use((req, res, next) => {
  res.set('X-Noworries-App', 'ping-only');
  next();
});

app.get('/ping', (req, res) => {
  res.type('text/plain').send('pong');
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    mode: 'ping-only',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/ready', (req, res) => {
  res.status(200).json({
    status: 'ready',
    mode: 'ping-only',
  });
});

app.get('*', (req, res) => {
  res.status(200).type('text/plain').send('ping-only server running');
});

app.listen(PORT, () => {
  console.log(`[ping-only] listening on port ${PORT}`);
});