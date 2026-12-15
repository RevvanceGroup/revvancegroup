import { onRequest as inquiry } from './api/inquiry.js';

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/inquiry' || path === '/api/inquiry/') {
      return inquiry({ request, env });
    }
    return env.ASSETS.fetch(request);
  }
};
