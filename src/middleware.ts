import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware((context, next) => {
  const url = new URL(context?.request?.url);
  const path = url?.pathname?.toLowerCase();

  if (path === '/homepage' || path === '/home') {
    // Redirect to "/"
    return context.redirect('/', 301); // Use 301 for permanent redirect
  }

  // Continue normally for other routes
  return next();
});
