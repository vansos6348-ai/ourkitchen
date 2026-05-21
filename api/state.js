/**
 * 云端同步 API（Vercel Serverless）
 * 需在 Vercel 项目设置中配置 Upstash Redis 环境变量（见 README-DEPLOY.md）
 */
const DEFAULT_STATE = {
  todo: [],
  history: [],
  orderCounts: {},
  customDishes: {},
};

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

module.exports = async function handler(req, res) {
  cors(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const room = process.env.KITCHEN_ROOM_ID || 'our-kitchen-shared';
  const base = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!base || !token) {
    return res.status(503).json({
      error: 'sync_not_configured',
      message: '请在 Vercel 配置 Upstash 环境变量，详见 README-DEPLOY.md',
    });
  }

  const headers = { Authorization: `Bearer ${token}` };

  if (req.method === 'GET') {
    try {
      const r = await fetch(`${base}/get/${encodeURIComponent(room)}`, { headers });
      const data = await r.json();
      if (!data.result) {
        return res.status(200).json(DEFAULT_STATE);
      }
      const parsed = JSON.parse(data.result);
      return res.status(200).json(parsed);
    } catch (e) {
      return res.status(500).json({ error: 'read_failed' });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const value = encodeURIComponent(body);
      const r = await fetch(`${base}/set/${encodeURIComponent(room)}/${value}`, {
        method: 'GET',
        headers,
      });
      if (!r.ok) {
        return res.status(500).json({ error: 'write_failed' });
      }
      return res.status(200).json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: 'write_failed' });
    }
  }

  return res.status(405).json({ error: 'method_not_allowed' });
};
