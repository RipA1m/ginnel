import { defineConfig } from 'vite'

// Relative asset URLs so one build works both at a domain root (Freebuff Sites)
// and under /ginnel/ (GitHub Pages).
export default defineConfig({
  base: './',
})
