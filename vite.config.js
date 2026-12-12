import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'dg-v2.png'],
            manifest: {
                name: 'Hazem Gamal Kamal Portfolio',
                short_name: 'Hazem Portfolio',
                description: 'Full Stack Developer & Cybersecurity Engineer Portfolio',
                theme_color: '#6366f1',
                background_color: '#080c14',
                display: 'standalone',
                orientation: 'portrait',
                start_url: '/',
                scope: '/',
                icons: [
                    {
                        src: '/pwa-192x192.png',
                        sizes: '192x192',
                        type: 'image/png',
                        purpose: 'any',
                    },
                    {
                        src: '/pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any',
                    },
                    {
                        src: '/pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'maskable',
                    },
                ],
            },
            workbox: {
                maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
                globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
                // Exclude backend APIs and admin paths from offline service worker navigation fallback
                navigateFallback: '/index.html',
                navigateFallbackDenylist: [/^\/api\//, /^\/tech\/mode1\/dash\/hg\/admin/],
                runtimeCaching: [
                    {
                        // Cache Google Fonts & Fontshare stylesheets
                        urlPattern: /^https:\/\/(fonts\.googleapis\.com|api\.fontshare\.com)\/.*/i,
                        handler: 'StaleWhileRevalidate',
                        options: {
                            cacheName: 'google-font-stylesheets',
                        },
                    },
                    {
                        // Cache Google Fonts & Fontshare font files
                        urlPattern: /^https:\/\/(fonts\.gstatic\.com|cdn\.fontshare\.com)\/.*/i,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'web-fonts',
                            expiration: {
                                maxEntries: 30,
                                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                            },
                        },
                    },
                    {
                        // Cache Cloudinary image previews (stale while revalidate)
                        urlPattern: /^https:\/\/res\.cloudinary\.com\/.*\/image\/upload\/.*/i,
                        handler: 'StaleWhileRevalidate',
                        options: {
                            cacheName: 'cloudinary-images',
                            expiration: {
                                maxEntries: 60,
                                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                            },
                            cacheableResponse: {
                                statuses: [0, 200],
                            },
                        },
                    },
                ],
            },
        }),
    ],
    resolve: {
        alias: {
            'react-hot-toast': path.resolve(__dirname, 'node_modules/react-hot-toast/dist/index.js'),
        },
    },
    css: {
        transformer: 'postcss',
    },
    build: {
        cssMinify: false,
        chunkSizeWarningLimit: 10000,
    },
    server: {
        port: 5173,
        proxy: {
            '/api': { target: 'http://localhost:3000', changeOrigin: true },
        },
    },
});
