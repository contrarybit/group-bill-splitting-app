/// <reference types="node" />

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { GLASS_BACKGROUND_LICENSES } from './backgrounds';

describe('bundled background image credits', () => {
  it('lists every manifest image in the license table and bundles its file', () => {
    const license = readFileSync(resolve(__dirname, '../../assets/backgrounds/LICENSE.md'), 'utf8');
    expect(license).toContain('| File | Title | Author | Source URL | License | Modifications |');

    for (const image of GLASS_BACKGROUND_LICENSES) {
      const row = license
        .split('\n')
        .find((line) => line.startsWith(`| ${image.filename} |`));
      expect(row).toContain(
        `| ${image.title} | ${image.author} | [Pixabay](${image.source}) | ${image.license} | ${image.modifications} |`,
      );
      expect(existsSync(resolve(__dirname, '../../assets/backgrounds', image.filename))).toBe(true);
    }
  });
});
