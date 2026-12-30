#!/usr/bin/env node
/**
 * Publicación en un comando (sin dependencias ni `gh` CLI):
 *   npm run publish -- "mensaje del commit"     # con cambios sin commit (los commitea y los sube)
 *   npm run publish                             # con commits ya hechos en la rama actual
 *
 * Qué hace:
 *   1. Crea/usa una rama (si estás en `main` crea `publish/YYYYMMDD-HHMMSS`).
 *   2. Commitea los cambios pendientes (exige mensaje) y hace push a GitHub.
 *   3. Abre PR a `main` (o reutiliza una PR abierta de esa rama) y activa auto-merge (squash).
 *   4. En cuanto CI (`build`) pasa, GitHub mergea solo -> hbuilds despliega -> Post-deploy smoke verifica.
 *
 * Autenticación: usa `git credential fill` (tu credential manager de git); nunca imprime el token.
 */
import { spawnSync } from 'node:child_process';

function run(cmd, args, { inherit = false, input } = {}) {
  const res = spawnSync(cmd, args, {
    encoding: 'utf8',
    stdio: inherit ? ['ignore', 'inherit', 'inherit'] : ['pipe', 'pipe', 'pipe'],
    input,
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    const detail = (res.stderr || res.stdout || '').trim();
    throw new Error(`Falló \`${cmd} ${args.join(' ')}\` (exit ${res.status})${detail ? `: ${detail}` : ''}`);
  }
  return (res.stdout || '').trim();
}

const git = (args, opts) => run('git', args, opts);

function getGitHubToken() {
  const res = spawnSync('git', ['credential', 'fill'], {
    encoding: 'utf8',
    input: 'protocol=https\nhost=github.com\n\n',
  });
  if (res.status !== 0) {
    throw new Error('`git credential fill` falló. Asegúrate de tener credenciales de GitHub guardadas en tu credential manager.');
  }
  const line = (res.stdout || '').split(/\r?\n/).find((l) => l.startsWith('password='));
  const token = line ? line.slice('password='.length).trim() : '';
  if (!token) throw new Error('No se encontró token para github.com en el credential manager de git.');
  return token;
}

function parseOrigin(ownerRepoText) {
  const m = String(ownerRepoText).match(/github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?\/?$/);
  if (!m) throw new Error(`No reconozco un remoto de GitHub en origin: ${ownerRepoText}`);
  return { owner: m[1], repo: m[2] };
}

function timestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

async function main() {
  const args = [...process.argv.slice(2)];
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Uso:\n  npm run publish -- "mensaje del commit"\n  npm run publish -- -m "mensaje" --branch mi-rama\n  npm run publish   (con commits ya hechos en la rama actual)');
    return;
  }

  let branchOpt = '';
  for (const flag of ['--branch', '-b']) {
    const idx = args.indexOf(flag);
    if (idx !== -1) {
      branchOpt = args[idx + 1] || '';
      args.splice(idx, 2);
      if (!branchOpt) throw new Error(`Falta el nombre de rama tras ${flag}.`);
      break;
    }
  }
  const message = args.filter((a) => a !== '-m' && a !== '--message').join(' ').trim();

  const repoRoot = git(['rev-parse', '--show-toplevel']);
  process.chdir(repoRoot);

  const dirty = git(['status', '--porcelain']).length > 0;
  if (dirty && !message) {
    throw new Error('Tienes cambios sin commit. Pásame el mensaje: npm run publish -- "mensaje del commit"');
  }

  git(['fetch', 'origin', 'main'], { inherit: true });
  const { owner, repo } = parseOrigin(git(['remote', 'get-url', 'origin']));
  const currentBranch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
  const branch = branchOpt || (currentBranch !== 'HEAD' && currentBranch !== 'main' ? currentBranch : `publish/${timestamp()}`);

  let switched = false;
  if (branch !== currentBranch) {
    const ahead = Number(git(['rev-list', '--count', 'origin/main..HEAD'])) || 0;
    const startPoint = ahead === 0 ? 'origin/main' : 'HEAD';
    git(['switch', '-c', branch, startPoint], { inherit: true });
    switched = true;
  }

  if (dirty) {
    git(['add', '-A']);
    git(['commit', '-m', message], { inherit: true });
  }

  git(['push', '-u', 'origin', branch], { inherit: true });

  const token = getGitHubToken();
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'noworries-publish',
  };

  async function ghApi(pathname, method = 'GET', body) {
    const res = await fetch(`https://api.github.com${pathname}`, {
      method,
      headers: body ? { ...headers, 'Content-Type': 'application/json' } : headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = {};
    try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
    if (!res.ok) {
      throw new Error(`GitHub API ${method} ${pathname} -> HTTP ${res.status}: ${data.message || text.slice(0, 200)}`);
    }
    return data;
  }

  const existing = await ghApi(`/repos/${owner}/${repo}/pulls?state=open&base=main&head=${encodeURIComponent(`${owner}:${branch}`)}`);
  const title = message || git(['log', '-1', '--pretty=%s']);
  let pr = Array.isArray(existing) && existing.length > 0 ? existing[0] : null;
  if (!pr) {
    pr = await ghApi(`/repos/${owner}/${repo}/pulls`, 'POST', {
      title,
      head: branch,
      base: 'main',
      body: 'PR creada con `npm run publish`. Auto-merge (squash) activado; CI `build` debe pasar.',
    });
  }

  const mutation = `mutation EnableAutoMerge($id: ID!, $method: PullRequestMergeMethod!) {
  enablePullRequestAutoMerge(input: { pullRequestId: $id, mergeMethod: $method }) { clientMutationId }
}`;

  for (const method of ['SQUASH', 'MERGE']) {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: mutation, variables: { id: pr.node_id, method } }),
    });
    const json = await res.json();
    if (res.ok && !json.errors?.length) break;
    if (method === 'MERGE') {
      console.warn(`Aviso: no se pudo activar auto-merge automáticamente (${JSON.stringify(json.errors || json).slice(0, 200)}).`);
    }
  }

  const freshPr = await ghApi(`/repos/${owner}/${repo}/pulls/${pr.number}`);
  if (switched && currentBranch !== 'HEAD') {
    try { git(['switch', currentBranch], { inherit: true }); } catch { /* best-effort */ }
  }

  console.log(`\nPR #${freshPr.number}: ${freshPr.html_url}`);
  if (freshPr.merged) {
    console.log('Ya está mergeada. hbuilds la desplegará en ~1 min y Post-deploy smoke la verificará.');
  } else if (freshPr.auto_merge) {
    console.log('Auto-merge (squash) activado: se mergeará sola en cuanto pase el check "build".');
    console.log('Después hbuilds despliega (~1 min) y Post-deploy smoke lo verifica automáticamente.');
  } else {
    console.error('No quedó activo el auto-merge. Revisa la PR en GitHub y fusiónala manualmente.');
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`\nError en npm run publish: ${err.message}`);
  process.exit(1);
});
