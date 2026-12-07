import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default {
  poweredByHeader: false,
  devIndicators: false,
  serverExternalPackages: ['cloudinary'],
  outputFileTracingRoot: projectRoot,
  turbopack: { root: projectRoot },
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
};
