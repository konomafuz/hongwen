// run.mjs
globalThis.window = globalThis;
// Setup chainable mock element helper
const makeMockElement = (tag) => ({
  tagName: tag ? tag.toUpperCase() : 'DIV',
  appendChild: (child) => child,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {},
  removeEventListener: () => {},
  classList: {
    add: () => {},
    remove: () => {},
    toggle: () => {},
    contains: () => false
  },
  style: {},
  dataset: {},
  getAttribute: () => '',
  setAttribute: () => {},
  removeAttribute: () => {},
  innerHTML: '',
  textContent: '',
  children: []
});

globalThis.document = {
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => {},
  createElement: (tag) => makeMockElement(tag),
  querySelector: () => makeMockElement(),
  querySelectorAll: () => [],
  getElementById: () => makeMockElement(),
  body: makeMockElement('body')
};
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {}
};
globalThis.CustomEvent = class {};
// navigator mock not needed if already present, or mock it properly:
if (!globalThis.navigator) {
  globalThis.navigator = { userAgent: '' };
} else {
  Object.defineProperty(globalThis, 'navigator', {
    value: { userAgent: '' },
    writable: true,
    configurable: true
  });
}

// Setup DOM event capture
const listeners = {};
document.addEventListener = (event, callback) => {
  listeners[event] = listeners[event] || [];
  listeners[event].push(callback);
};

// Also mock window.setTimeout to immediately execute or record it
const timeouts = [];
window.setTimeout = (callback, delay) => {
  timeouts.push({ callback, delay });
};

import('../novel-website/kongzhitai/src/main.js')
  .then(() => import('../novel-website/kongzhitai/src/dashboard-home.js'))
  .then(() => import('../novel-website/kongzhitai/src/dashboard-pages.js'))
  .then(async () => {
    console.log("ESM 加载一切顺利。准备触发 studio-layout-ready 并运行回调...");
    
    // Trigger studio-layout-ready
    const readyCallbacks = listeners['studio-layout-ready'] || [];
    console.log(`找到 ${readyCallbacks.length} 个 studio-layout-ready 监听器，开始执行...`);
    
    for (const cb of readyCallbacks) {
      try {
        await cb();
      } catch (err) {
        console.error("执行 studio-layout-ready 监听器报错:", err);
      }
    }

    // Process timeouts
    console.log(`处理 ${timeouts.length} 个 setTimeout 延迟回调...`);
    for (const t of timeouts) {
      try {
        await t.callback();
      } catch (err) {
        console.error(`执行 setTimeout 延迟 ${t.delay}ms 回调报错:`, err);
      }
    }

    console.log("模拟执行完成。");
  })
  .catch((err) => {
    console.error("动态加载或顶层报错:", err);
  });
