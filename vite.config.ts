import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        comments: { legal: true },
        banner: '/*! Portfolio design and original code © Namandip Raj. Third-party components retain their respective licenses. */',
      },
    },
  },
});
