import { connectHost } from '@openchamber/sdk';
import { applyHostReady } from '@openchamber/sdk/ui';
import { renderMmd } from './render.mjs';

const root = '.ns-egraph/graphs';
const host = connectHost();
const graph = document.querySelector('#graph');
const format = document.querySelector('#format');
const refresh = document.querySelector('#refresh');
const status = document.querySelector('#status');
const output = document.querySelector('#output');

let directory;
let request = 0;
let source = null;

function show(message, content = null) {
  status.textContent = message;
  output.textContent = content ?? '';
  output.hidden = content === null;
}

function showSource() {
  if (source === null) return;
  try {
    show('', format.value === 'mmd' ? renderMmd(source) : source);
  } catch {
    show('Could not render this graph as MMD. Select Raw JSON to view the file.');
  }
}

async function loadGraph() {
  const name = graph.value;
  const id = ++request;
  source = null;
  show('Loading graph…');
  try {
    const { content } = await host.readFile(`${root}/${name}`);
    if (id !== request) return;
    source = content;
    showSource();
  } catch (error) {
    if (id === request) show(`Could not read ${name}. ${error.message}`);
  }
}

async function loadGraphs(preferred = '') {
  const id = ++request;
  source = null;
  graph.replaceChildren();
  graph.disabled = true;
  refresh.disabled = !directory;
  if (!directory) {
    show('Open a project to see its exploration graphs.');
    return;
  }

  show('Finding exploration graphs…');
  try {
    const { entries } = await host.listDir(root);
    if (id !== request) return;
    const files = entries.filter(({ kind, name }) => (
      kind === 'file' && name.endsWith('.json') && !/[\\/]/.test(name)
    ));
    if (!files.length) {
      show(`No graphs in ${root}/.`);
      return;
    }
    graph.replaceChildren(...files.map(({ name }) => new Option(name, name)));
    graph.value = files.some(({ name }) => name === preferred) ? preferred : files[0].name;
    graph.disabled = false;
    await loadGraph();
  } catch (error) {
    if (id !== request) return;
    show(error.code === 'NOT_FOUND'
      ? `No graphs in ${root}/.`
      : `Could not list exploration graphs. ${error.message}`);
  }
}

graph.addEventListener('change', () => void loadGraph());
format.addEventListener('change', showSource);
refresh.addEventListener('click', () => void loadGraphs(graph.value));
host.onReady((context) => applyHostReady(context, document.documentElement));
host.onDirectory((nextDirectory) => {
  if (nextDirectory === directory) return;
  directory = nextDirectory;
  void loadGraphs();
});
