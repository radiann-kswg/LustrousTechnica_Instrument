// Run with Node.js and an authenticated GitHub CLI. All queries are read-only.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const hub = 'radiann-kswg/LustrousTechnica_Instrument';
const projectUrl = 'https://github.com/users/radiann-kswg/projects/1';
const readme = readFileSync(new URL('README.md', import.meta.url), 'utf8');

function query(source, paginate = false) {
  const args = ['api', 'graphql', '-f', 'query=' + source];
  if (paginate) args.push('--paginate', '--slurp');
  return JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }));
}

const pages = query(`query($endCursor: String) {
  user(login:"radiann-kswg") {
    projectV2(number:1) {
      url public
      repositories(first:100, after:$endCursor) {
        pageInfo { hasNextPage endCursor }
        nodes { nameWithOwner visibility }
      }
    }
  }
}`, true);

const feedbackForm = 'vrchat-feedback.yml';
const feedback = 'https://github.com/' + hub + '/issues/new?template=' + feedbackForm;
assert(existsSync(new URL('.github/ISSUE_TEMPLATE/' + feedbackForm, import.meta.url)), 'Missing VRChat issue form');
assert(readme.includes('](' + feedback + ')'), 'Missing VRChat feedback link in README');
const published = new Set();
for (const page of pages) {
  const project = page.data.user.projectV2;
  assert(project.public && project.url === projectUrl, 'Check project visibility and URL');
  for (const repo of project.repositories.nodes) {
    if (repo?.visibility === 'PUBLIC') published.add(repo.nameWithOwner);
  }
}
assert(published.has(hub), 'Hub is missing from the public project');
assert(readme.includes('](' + projectUrl + ')'), 'Project link missing');

const guide = readFileSync(new URL('GUIDE.md', import.meta.url), 'utf8');
assert(readme.includes('](GUIDE.md)'), 'Reading guide link missing');
// Only catalog sections define entries. Shortcuts still need public destinations.
const catalogSections = [...readme.matchAll(/^## (製品一覧|関連資料)\r?\n[\s\S]*?(?=^## |(?![\s\S]))/gm)];
assert.deepEqual(catalogSections.map(section => section[1]), ['製品一覧', '関連資料'],
  'Missing or duplicate catalog heading');
const listed = new Set();
const docs = new Set();
for (const match of (readme + guide).matchAll(/\]\(https:\/\/github\.com\/([^)]+)\)/g)) {
  const [owner, repo, kind, ...rest] = match[1].split('/');
  if (owner === 'users') {
    assert.equal('https://github.com/' + match[1], projectUrl, 'Unexpected project link');
    continue;
  }
  const name = owner + '/' + repo;
  const line = match.index < readme.length
    ? 'README.md:' + readme.slice(0, match.index).split('\n').length
    : 'GUIDE.md:' + guide.slice(0, match.index - readme.length).split('\n').length;
  assert(published.has(name), 'Unlisted or non-public repository at ' + line);
  if (!kind) {
    assert(match.index < readme.length, 'Use a document link in GUIDE.md at ' + line);
    if (!catalogSections.some(section => match.index >= section.index &&
      match.index < section.index + section[0].length)) continue;
    assert(!listed.has(name), 'Duplicate catalog entry: ' + name);
    listed.add(name);
  } else if (kind === 'blob') {
    docs.add(match[1].split('#')[0]);
  } else {
    assert((name === hub && kind === 'issues' && !rest.length) || 'https://github.com/' + match[1] === feedback,
      'Unexpected URL at ' + line);
  }
}

published.delete(hub);
assert.deepEqual(listed, published, 'README repository links differ from the public project list');

// The site mirrors the README catalog, followed by a link back to the hub.
const site = readFileSync(new URL('docs/index.html', import.meta.url), 'utf8');
const siteUrl = 'https://lustrous-tech.radiann6631.net/';
assert(readme.includes('](' + siteUrl + ')'), 'Product site link missing');
const hubUrl = 'https://github.com/' + hub;
const links = [...site.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)].map(m => m[1]);
// Links to the author's site (RadianNs_WebSite) sit beside the hub navigation.
const authorSite = 'https://www.numbertales-radiann.net/';
const journal = ['4000-series', 'decimalist-processor', 'multivalued-logic-packages', 'vrchat-worlds']
  .map(id => authorSite + '#' + id);
// Rights guidance must stay reachable from the site, since the README is not published there.
assert(existsSync(new URL('RIGHTS.md', import.meta.url)), 'RIGHTS.md is missing');
assert(readme.includes('](' + siteUrl + 'ic/)') && existsSync(new URL('docs/ic/index.html', import.meta.url)));
const navigation = ['ic/', projectUrl, hubUrl + '/blob/main/GUIDE.md', hubUrl + '/blob/main/RIGHTS.md', hubUrl,
  authorSite, ...journal, feedback, 'https://www.unauthedlogica-radiann.com/',
  // Viewer pages shown beside the screenshots in the related-resources section.
  ...['Numbers', 'HttpResponceDataCode'].map(name => 'https://radiann-kswg.github.io/CheatSheet-of_' + name + '/')];
for (const url of navigation) assert(links.includes(url), 'Missing site link: ' + url);
const products = links.filter(url => !navigation.includes(url));
assert.deepEqual(products, [...listed].map(name => 'https://github.com/' + name),
  'Site links or order differ from README');

// Batch all file checks into one GraphQL request, using the branch in each URL.
const fields = [...docs].map((url, i) => {
  const [owner, repo, , branch, ...parts] = url.split('/');
  const quote = JSON.stringify;
  const ref = branch + ':' + parts.join('/');
  return `doc${i}: repository(owner:${quote(owner)}, name:${quote(repo)}) {
    object(expression:${quote(ref)}) { __typename }
  }`;
});
assert(fields.length, 'No document links found');
const { data } = query('query {' + fields.join('\n') + '}');
const broken = [...docs].filter((url, i) => data['doc' + i]?.object?.__typename !== 'Blob');
assert.deepEqual(broken, [], 'Missing document links');
console.log(`OK: ${listed.size} public repositories, ${docs.size} documents, 1 project, matching site`);
