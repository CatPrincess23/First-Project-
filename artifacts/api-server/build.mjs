import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build as esbuild } from "esbuild";
import esbuildPluginPino from "esbuild-plugin-pino";
import { rm, mkdir, rename } from "node:fs/promises";

// Plugins (e.g. 'esbuild-plugin-pino') may use `require` to resolve dependencies
globalThis.require = createRequire(import.meta.url);

const artifactDir = path.dirname(fileURLToPath(import.meta.url));
// Repo root is two levels up from artifacts/api-server/
const repoRoot = path.resolve(artifactDir, "../..");

// ─── Shared esbuild config ────────────────────────────────────────────────────
// Both the local-dev server (src/index.ts) and the Vercel serverless function
// (src/vercel.ts) share the same bundler settings. Only entrypoint and outdir differ.
const sharedConfig = {
  platform: "node",
  bundle: true,
  format: "esm",
  outExtension: { ".js": ".mjs" },
  logLevel: "info",
  // Some packages may not be bundleable; externalize them. Add more as needed.
  // Examples: native modules that load dynamically, packages with path traversal.
  external: [
    "*.node",
    "sharp",
    "better-sqlite3",
    "sqlite3",
    "canvas",
    "bcrypt",
    "argon2",
    "fsevents",
    "re2",
    "farmhash",
    "xxhash-addon",
    "bufferutil",
    "utf-8-validate",
    "ssh2",
    "cpu-features",
    "dtrace-provider",
    "isolated-vm",
    "lightningcss",
    "pg-native",
    "oracledb",
    "mongodb-client-encryption",
    "nodemailer",
    "handlebars",
    "knex",
    "typeorm",
    "protobufjs",
    "onnxruntime-node",
    "@tensorflow/*",
    "@prisma/client",
    "@mikro-orm/*",
    "@grpc/*",
    "@swc/*",
    "@aws-sdk/*",
    "@azure/*",
    "@opentelemetry/*",
    "@google-cloud/*",
    "@google/*",
    "googleapis",
    "firebase-admin",
    "@parcel/watcher",
    "@sentry/profiling-node",
    "@tree-sitter/*",
    "aws-sdk",
    "classic-level",
    "dd-trace",
    "ffi-napi",
    "grpc",
    "hiredis",
    "kerberos",
    "leveldown",
    "miniflare",
    "mysql2",
    "newrelic",
    "odbc",
    "piscina",
    "realm",
    "ref-napi",
    "rocksdb",
    "sass-embedded",
    "sequelize",
    "serialport",
    "snappy",
    "tinypool",
    "usb",
    "workerd",
    "wrangler",
    "zeromq",
    "zeromq-prebuilt",
    "playwright",
    "puppeteer",
    "puppeteer-core",
    "electron",
  ],
  sourcemap: "linked",
  plugins: [
    // pino relies on workers for logging; use a plugin instead of externalizing it
    esbuildPluginPino({ transports: ["pino-pretty"] }),
  ],
  // CJS-only packages (e.g. express) bundled into ESM output need this shim
  banner: {
    js: `import { createRequire as __bannerCrReq } from 'node:module';
import __bannerPath from 'node:path';
import __bannerUrl from 'node:url';

globalThis.require = __bannerCrReq(import.meta.url);
globalThis.__filename = __bannerUrl.fileURLToPath(import.meta.url);
globalThis.__dirname = __bannerPath.dirname(globalThis.__filename);
`,
  },
};

async function buildAll() {
  const distDir = path.resolve(artifactDir, "dist");
  await rm(distDir, { recursive: true, force: true });

  // ── 1. Local-dev server bundle ──────────────────────────────────────────────
  // src/index.ts starts app.listen() on $PORT. Used by `pnpm run start` locally.
  await esbuild({
    ...sharedConfig,
    entryPoints: [path.resolve(artifactDir, "src/index.ts")],
    outdir: distDir,
  });

  // ── 2. Vercel serverless function bundle ────────────────────────────────────
  // src/vercel.ts does `export default app` — no app.listen(), compatible with
  // Vercel's Node.js function runtime. Output goes to api/index.mjs at repo root
  // so vercel.json can find it at the standard /api/ path.
  // Output goes to api/ at repo root. esbuild names the main bundle after the
  // source file (vercel.mjs), then we rename it to index.mjs so vercel.json
  // can reference the canonical /api/index.mjs path.
  const vercelFnDir = path.resolve(repoRoot, "api");
  await rm(vercelFnDir, { recursive: true, force: true });
  await mkdir(vercelFnDir, { recursive: true });
  await esbuild({
    ...sharedConfig,
    entryPoints: [path.resolve(artifactDir, "src/vercel.ts")],
    outdir: vercelFnDir,
  });
  // Rename vercel.mjs → index.mjs (and its sourcemap) so vercel.json can
  // reference /api/index.mjs. The pino worker files keep their own names.
  await rename(
    path.resolve(vercelFnDir, "vercel.mjs"),
    path.resolve(vercelFnDir, "index.mjs"),
  ).catch(() => {}); // no-op if already named correctly
  await rename(
    path.resolve(vercelFnDir, "vercel.mjs.map"),
    path.resolve(vercelFnDir, "index.mjs.map"),
  ).catch(() => {});
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
