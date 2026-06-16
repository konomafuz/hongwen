const fs = require('fs');
const http = require('http');

// Helper to make HTTP requests
function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(data);
          }
        } else {
          reject(new Error(`Request failed with status ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function run() {
  console.log("=== Starting SQLite Integration verification ===");

  // 1. Auth Login / Register
  let token = null;
  try {
    const loginData = await request('POST', '/api/auth/login', {
      email: 'writer@firefly.com',
      password: 'writerpass123'
    });
    token = loginData.access_token;
    console.log("Logged in successfully. User ID:", loginData.user.id);
  } catch (err) {
    console.log("Login failed, attempting register...");
    const regData = await request('POST', '/api/auth/register', {
      email: 'writer@firefly.com',
      password: 'writerpass123',
      nickname: '萤火作家'
    });
    token = regData.access_token;
    console.log("Registered and logged in successfully. User ID:", regData.user.id);
  }

  // 2. Fetch Projects
  const projects = await request('GET', '/api/projects', null, token);
  console.log(`Fetched ${projects.length} projects.`);
  let activeProject = projects.find(p => p.title === '她重生后，决定毁灭最爱她的人');
  if (!activeProject) {
    activeProject = await request('POST', '/api/projects', { title: '她重生后，决定毁灭最爱她的人', mode: 'guide' }, token);
    console.log("Created project:", activeProject.title);
  }

  // 3. Fetch Chapters
  let chapters = await request('GET', `/api/projects/${activeProject.id}/chapters`, null, token);
  console.log(`Fetched ${chapters.length} chapters.`);
  if (chapters.length === 0) {
    const defaultChapter = { chapter_number: 1, title: '两夜重生', outline: '### 第一章：大纲原文', content: '' };
    const ch = await request('POST', `/api/projects/${activeProject.id}/chapters`, defaultChapter, token);
    chapters = [ch];
    console.log("Created default chapter.");
  }

  const activeChapter = chapters[0];
  console.log("Active Chapter before update:", {
    id: activeChapter.id,
    title: activeChapter.title,
    outline: activeChapter.outline,
    content: activeChapter.content
  });

  // 4. Update Chapter outline & content
  const testOutline = "### 大纲更新测试时间：" + new Date().toISOString();
  const testContent = "### 1.1 正文更新测试时间：" + new Date().toISOString();
  
  await request('PUT', `/api/projects/${activeProject.id}/chapters/${activeChapter.id}`, {
    title: activeChapter.title,
    outline: testOutline,
    content: testContent
  }, token);
  console.log("Chapter updated via API.");

  // 5. Query chapters again to verify API response
  const refreshedChapters = await request('GET', `/api/projects/${activeProject.id}/chapters`, null, token);
  const refreshedChapter = refreshedChapters.find(c => c.id === activeChapter.id);
  console.log("Active Chapter after update (API):", {
    id: refreshedChapter.id,
    outline: refreshedChapter.outline,
    content: refreshedChapter.content
  });

  if (refreshedChapter.outline === testOutline && refreshedChapter.content === testContent) {
    console.log("✅ SUCCESS: API updates match successfully!");
  } else {
    console.error("❌ ERROR: Outline or content mismatch!");
    process.exit(1);
  }
}

run().catch(err => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
