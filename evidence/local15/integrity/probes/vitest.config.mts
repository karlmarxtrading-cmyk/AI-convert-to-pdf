import {defineConfig} from 'vitest/config';
export default defineConfig({
  publicDir:false,
  test:{environment:'jsdom',include:['evidence/local15/integrity/probes/corpus.test.ts'],maxWorkers:1,testTimeout:120_000},
});
