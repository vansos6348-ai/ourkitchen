/**
 * 云端同步 API（Netlify Functions）
 * 需在 Netlify 站点设置中配置 Upstash Redis 环境变量（见 README-DEPLOY.md）
 */
const DEFAULT_STATE = {
  todo: [],
  history: [],
  orderCounts: {},
  customDishes: {},
};

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const room = process.env.KITCHEN_ROOM_ID || 'our-kitchen-shared';
  const base = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!base || !token) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        error: 'sync_not_configured',
        message: '请在 Netlify 配置 Upstash 环境变量，详见 README-DEPLOY.md',
      }),
    };
  }

  const auth = { Authorization: `Bearer ${token}` };

  if (event.httpMethod === 'GET') {
    try {
      const r = await fetch(`${base}/get/${encodeURIComponent(room)}`, { headers: auth });
      const data = await r.json();
      if (!data.result) {
        return { statusCode: 200, headers, body: JSON.stringify(DEFAULT_STATE) };
      }
      return { statusCode: 200, headers, body: data.result };
    } catch (e) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'read_failed' }) };
    }
  }

  if (event.httpMethod === 'POST') {
    try {
      const body = event.body || JSON.stringify(DEFAULT_STATE);
      const value = encodeURIComponent(body);
      const r = await fetch(`${base}/set/${encodeURIComponent(room)}/${value}`, {
        headers: auth,
      });
      if (!r.ok) {
        return { statusCode: 500, headers, body: JSON.stringify({ error: 'write_failed' }) };
      }
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    } catch (e) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'write_failed' }) };
    }
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: 'method_not_allowed' }) };
};
