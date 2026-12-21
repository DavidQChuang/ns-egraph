// Keep the graph shapes and revision semantics aligned with Graph.render in egraph.py.
const shapes = new Map(Object.entries({
  origin: ['([', '])'],
  goal: ['{{', '}}'],
  question: ['[/', '/]'],
  hypothesis: ['[\\', '\\]'],
  work: ['[', ']'],
  source: ['[(', ')]'],
  observation: ['(', ')'],
  claim: ['[[', ']]'],
  hint: ['>', ']'],
}));
const edgeTypes = new Set(['spawns', 'derives', 'yields', 'cites', 'supports',
  'refutes', 'answers', 'depends_on']);
const evidenceEdges = new Set(['supports', 'refutes', 'cites', 'answers']);
const stateFields = new Set(['retract_reason', 'note', 'verification', 'acceptance']);
const inactiveStates = new Set(['retracted', 'rejected', 'refuted']);

function labelText(text) {
  const lines = [];
  let line = '';
  for (let word of text.trim().split(/\s+/u)) {
    if (line.length + 1 + word.length > 42 && line) {
      lines.push(line);
      line = '';
    }
    while (word.length > 42) {
      lines.push(word.slice(0, 42));
      word = word.slice(42);
    }
    line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines.map((part) => part.replace(/["#<>&`]/g, (char) => `#${char.charCodeAt(0)};`)).join('<br/>');
}

function contentRevision(revisions) {
  let revision = revisions[0].rev;
  let previous;
  for (const { rev, title, payload } of revisions) {
    const content = Object.fromEntries(Object.entries(payload).filter(([key]) => !stateFields.has(key)));
    // Key ordering in payload objects has no effect on evidence freshness.
    const current = JSON.stringify([title, content], (_key, value) => (
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : Number(a > b)))
        : value
    ));
    if (current !== previous) revision = rev;
    previous = current;
  }
  return revision;
}

export function renderMmd(source) {
  const graph = JSON.parse(source);
  if (!['ns-egraph/1', 'ai-researcher-egraph/1'].includes(graph?.schema)) {
    throw new Error('Unsupported graph schema.');
  }
  const lines = ['flowchart TD', '  classDef origin stroke-width:3px'];
  const nodes = new Map();
  const styles = [];
  for (const [id, { kind, revisions }] of Object.entries(graph.nodes)) {
    if (!/^[a-z][a-z0-9]*-[0-9]+$/.test(id) || !shapes.has(kind)) {
      throw new Error('Invalid graph node.');
    }
    const name = id.replace('-', '_');
    const { title, state, payload, actor, rev } = revisions.at(-1);
    const [left, right] = shapes.get(kind);
    const origin = kind === 'origin';
    const heading = origin ? payload.statement || title : title;
    const detail = origin ? `Origin · recorded by ${actor}`
      : `${kind[0].toUpperCase()}${kind.slice(1)} · ${state.replaceAll('_', ' ')}`;
    lines.push(`  ${name}${left}"${labelText(heading)}<br/>${labelText(detail)}"${right}`);
    if (origin) lines.push(`  class ${name} origin`);
    if (inactiveStates.has(state)) styles.push(`  style ${name} stroke-dasharray: 5 5`);
    const evidence = kind === 'observation' || kind === 'claim';
    nodes.set(id, { name, state, rev, contentRev: evidence ? contentRevision(revisions) : undefined });
  }
  for (const { src, dst, type, src_rev: pinned } of graph.edges) {
    const from = nodes.get(src);
    const to = nodes.get(dst);
    if (!from || !to || !edgeTypes.has(type)) throw new Error('Invalid graph edge.');
    const stale = evidenceEdges.has(type) && (
      from.state === 'retracted' || (pinned && pinned !== from.rev && from.contentRev > pinned)
    );
    const arrow = stale || type === 'depends_on' ? '-.->' : '-->';
    lines.push(`  ${from.name} ${arrow}|${type.replaceAll('_', ' ')}| ${to.name}`);
  }
  return lines.concat(styles, '').join('\n');
}
