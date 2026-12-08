import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { renderMmd } from './panel/render.mjs';

test('renders the greenhouse example like the Python CLI', async () => {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const source = readFileSync(new URL('../../examples/greenhouse.json', import.meta.url), 'utf8');
  const { stdout: expected } = await promisify(execFile)('python3', ['-B', 'egraph.py', 'examples/greenhouse.json', 'render'], {
    cwd: root, encoding: 'utf8',
  });
  assert.equal(renderMmd(source), expected);
  assert.equal(renderMmd(source.replace('ns-egraph/1', 'ai-researcher-egraph/1')), expected);
});

test('escapes labels and distinguishes changed evidence from state-only revisions', () => {
  const graph = {
    schema: 'ns-egraph/1',
    nodes: {
      'obs-1': {
        kind: 'observation',
        revisions: [
          { rev: 1, title: 'Evidence', state: 'active', payload: {} },
          { rev: 2, title: 'Evidence', state: 'active', payload: { note: 'Reviewed' } },
        ],
      },
      'q-2': { kind: 'question', revisions: [{ title: '"<tag>"', state: 'open', payload: {} }] },
    },
    edges: [{ src: 'obs-1', dst: 'q-2', type: 'answers', src_rev: 1 }],
  };
  assert.match(renderMmd(JSON.stringify(graph)), /obs_1 -->\|answers\| q_2/);
  graph.nodes['obs-1'].revisions[1].title = 'New evidence';
  const mmd = renderMmd(JSON.stringify(graph));
  assert.match(mmd, /obs_1 -\.->\|answers\| q_2/);
  assert.match(mmd, /#34;#60;tag#62;#34;/);
  assert.throws(() => renderMmd('{}'), /Unsupported graph schema/);
});
