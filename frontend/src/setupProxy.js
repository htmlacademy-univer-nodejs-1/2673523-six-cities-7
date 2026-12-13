const { createProxyMiddleware } = require('http-proxy-middleware');

const isApiRequest = (pathname, request) => {
  if (!/^\/(users|offers|favorites|upload)(\/|$)/.test(pathname)) {
    return false;
  }

  const isFavoritesPage = pathname === '/favorites' || pathname === '/favorites/';
  return !(isFavoritesPage && request.method === 'GET' && request.headers.accept?.includes('text/html'));
};

module.exports = (app) => {
  app.use(createProxyMiddleware(isApiRequest, {
    target: process.env.API_PROXY_TARGET || 'http://127.0.0.1:4000',
    changeOrigin: true,
  }));
};
