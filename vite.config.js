import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const CERT_EXT_RE = /\.(png|jpe?g|webp|avif|gif|svg|pdf)$/i;

function certificatesAutoLoader() {
  const virtualId = 'virtual:certificates';
  const resolvedId = '\0' + virtualId;
  const certDir = path.resolve(process.cwd(), 'gambar/projects/certificates');

  const readCerts = () => {
    if (!fs.existsSync(certDir)) return [];
    return fs
      .readdirSync(certDir, { withFileTypes: true })
      .filter((d) => d.isFile() && CERT_EXT_RE.test(d.name))
      .map((d) => d.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
      .map((fileName, idx) => {
        const isPdf = /\.pdf$/i.test(fileName);
        const title = fileName
          .replace(/\.[^.]+$/, '')
          .replace(/[_-]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const encoded = fileName
          .split('/')
          .map((seg) => encodeURIComponent(seg).replace(/%26/g, '&'))
          .join('/');
        return {
          id: `cert-${idx + 1}-${fileName}`,
          title,
          src: `/projects/certificates/${encoded}`,
          isPdf,
        };
      });
  };

  return {
    name: 'certificates-auto-loader',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
    },
    load(id) {
      if (id === resolvedId) {
        const list = readCerts();
        return `export default ${JSON.stringify(list)};`;
      }
    },
    configureServer(server) {
      if (fs.existsSync(certDir)) {
        server.watcher.add(certDir);
      }
      const reloadIfCert = (filePath) => {
        if (path.resolve(filePath).startsWith(certDir)) {
          const mod = server.moduleGraph.getModuleById(resolvedId);
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('add', reloadIfCert);
      server.watcher.on('unlink', reloadIfCert);
      server.watcher.on('change', reloadIfCert);
    },
  };
}

export default defineConfig({
  plugins: [react(), certificatesAutoLoader()],
  publicDir: 'gambar',
});
