import { build } from 'esbuild';

const base = { bundle: true, format: 'esm', logLevel: 'warning', target: 'es2022' };
await build({ ...base, minify: true, entryPoints: ['src/client.mjs'], external: ['/keep.js'], outfile: 'dist/app.js' });
await build({ ...base, minify: true, entryPoints: ['src/count.mjs'], outfile: 'dist/count.js' });
await build({ ...base, minify: true, entryPoints: ['src/keep.mjs'], outfile: 'dist/keep.js' });
await build({ bundle: true, minify: true, logLevel: 'warning', entryPoints: ['site/style.css'], external: ['*.svg'], outfile: 'dist/style.css' });
await build({ ...base, platform: 'neutral', entryPoints: ['src/worker.mjs'], loader: { '.svg': 'text', '.png': 'binary' }, outfile: 'dist/worker.js' });
