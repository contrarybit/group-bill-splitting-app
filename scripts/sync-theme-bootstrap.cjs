const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const ts = require('typescript');

const projectRoot = path.resolve(__dirname, '..');
const themeSource = path.join(projectRoot, 'src', 'theme');
const publicIndex = path.join(projectRoot, 'public', 'index.html');
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chia-theme-bootstrap-'));

try {
  for (const file of ['accents.ts', 'backgrounds.ts', 'themes.ts', 'webBootstrap.ts']) {
    const sourcePath = path.join(themeSource, file);
    const source = fs.readFileSync(sourcePath, 'utf8');
    const output = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    }).outputText;
    fs.writeFileSync(path.join(tempDir, file.replace(/\.ts$/, '.js')), output);
  }

  const { THEME_BOOTSTRAP_SCRIPT } = require(path.join(tempDir, 'webBootstrap.js'));
  const html = fs.readFileSync(publicIndex, 'utf8');
  const startMarker = '<!-- THEME_BOOTSTRAP_START -->';
  const endMarker = '<!-- THEME_BOOTSTRAP_END -->';
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker);

  if (start < 0 || end < start || html.indexOf(startMarker, start + 1) >= 0) {
    throw new Error('Theme bootstrap markers are missing or duplicated in public/index.html.');
  }

  const before = html.slice(0, start + startMarker.length);
  const after = html.slice(end);
  const script = THEME_BOOTSTRAP_SCRIPT.replace(/<\/script/gi, '<\\/script');
  fs.writeFileSync(publicIndex, `${before}\n<script>${script}</script>\n${after}`);
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
