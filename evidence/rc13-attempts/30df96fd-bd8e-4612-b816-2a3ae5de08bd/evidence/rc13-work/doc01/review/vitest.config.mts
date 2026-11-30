import { defineConfig } from 'vitest/config';
export default defineConfig({test:{include:['evidence/rc13-work/doc01/review/*.test.ts'],css:{include:[/[/\\]katex[/\\]dist[/\\]katex\.min\.css(?:\?|$)/]}}});
