const apiBaseUrl = (process.env.API_BASE_URL || process.argv[2] || '').replace(/\/$/, '');
const frontendUrl = (process.env.FRONTEND_URL || process.argv[3] || '').replace(/\/$/, '');
const forbiddenLocalhost = ['http://localhost', '3000'].join(':');

function requireUrl(value, name) {
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function getText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.text();
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

async function main() {
  const api = requireUrl(apiBaseUrl, 'API_BASE_URL');
  const health = await getJson(`${api}/health`);
  if (health.status !== 'ok') {
    throw new Error(`/api/health returned unexpected payload: ${JSON.stringify(health)}`);
  }
  console.log('OK /api/health');

  if (frontendUrl) {
    const home = await getText(`${frontendUrl}/`);
    if (home.includes(forbiddenLocalhost)) {
      throw new Error(`Homepage still contains ${forbiddenLocalhost}`);
    }
    if (!home.includes('/kongzhitai/')) {
      throw new Error('Homepage does not contain /kongzhitai/ entry links');
    }
    console.log('OK homepage internal links');

    const consoleHtml = await getText(`${frontendUrl}/kongzhitai/`);
    if (!consoleHtml.includes('萤火写作')) {
      throw new Error('Console page does not contain the product name');
    }
    console.log('OK console entry');

    const mockPay = await getText(`${frontendUrl}/mock-alipay.html`);
    if (!mockPay.includes('内测模拟激活') || !mockPay.includes('不会发起真实扣款')) {
      throw new Error('Mock payment page does not clearly disclose internal simulated activation');
    }
    console.log('OK mock payment disclosure');
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
