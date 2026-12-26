// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';
// import tailwindcss from '@tailwindcss/vite';

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [tailwindcss(), react()],
//   build: {
//     target: 'es2020',
//     cssCodeSplit: true,
//     sourcemap: false,
//     chunkSizeWarningLimit: 1000,
//     rollupOptions: {
//       output: {
//         manualChunks(id) {
//           if (
//             id.includes('node_modules/react/') ||
//             id.includes('node_modules/react-dom/') ||
//             id.includes('node_modules/scheduler/')
//           ) {
//             return 'react-vendor';
//           }
//           if (
//             id.includes('node_modules/react-router/') ||
//             id.includes('node_modules/react-router-dom/')
//           ) {
//             return 'router-vendor';
//           }
//         },
//       },
//     },
//   },
//   server: {
//     port: 5173,
//     strictPort: false,
//   },
// });





















import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss(), react()],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    sourcemap: false,
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (
            id.includes('node_modules/react-router/') ||
            id.includes('node_modules/react-router-dom/')
          ) {
            return 'router-vendor';
          }
          if (id.includes('node_modules/react-icons/')) {
            return 'icons-vendor';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
