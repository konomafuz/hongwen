// mock DOM
globalThis.window = globalThis;
globalThis.document = {
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => {},
  querySelectorAll: () => [],
  getElementById: () => null,
  querySelector: () => null,
  body: {
    dataset: {},
    classList: {
      add: () => {},
      remove: () => {}
    }
  }
};
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {}
};
globalThis.CustomEvent = class {};
globalThis.navigator = { userAgent: '' };

import { state } from '../novel-website/kongzhitai/src/main.js';
import { mountDashboardHome } from '../novel-website/kongzhitai/src/dashboard-home.js';
import '../novel-website/kongzhitai/src/dashboard-pages.js';

console.log("所有模块加载成功！State:", state);

