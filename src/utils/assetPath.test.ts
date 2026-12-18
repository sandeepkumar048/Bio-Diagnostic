import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePublicAsset } from './assetPath';

test('resolvePublicAsset handles root, relative, and GitHub Pages subpath bases cleanly', () => {
  assert.equal(
    resolvePublicAsset('assets/aistudio/bio_logo_f495b8db.png', '/'),
    '/assets/aistudio/bio_logo_f495b8db.png'
  );
  assert.equal(
    resolvePublicAsset('/assets/aistudio/bio_logo_f495b8db.png', './'),
    './assets/aistudio/bio_logo_f495b8db.png'
  );
  assert.equal(
    resolvePublicAsset('assets/aistudio/bio_logo_f495b8db.png', '/biodiagnostics-path-labs/'),
    '/biodiagnostics-path-labs/assets/aistudio/bio_logo_f495b8db.png'
  );
  assert.equal(
    resolvePublicAsset('/assets/aistudio/2a_d09baa7c.png', '/my-repo'),
    '/my-repo/assets/aistudio/2a_d09baa7c.png'
  );
});
