/**
 * lib/github.ts
 * Fetches and aggregates source files from a public GitHub repository
 * using the GitHub REST API.
 */

const GITHUB_API = 'https://api.github.com';

// File extensions that are binary / non-textual — skip these
const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico',
  '.woff', '.woff2', '.ttf', '.eot', '.otf',
  '.mp4', '.mp3', '.webm', '.ogg', '.wav',
  '.zip', '.gz', '.tar', '.rar', '.7z',
  '.pdf', '.doc', '.docx', '.xls', '.xlsx',
  '.exe', '.dll', '.so', '.dylib', '.bin',
  '.lock',   // package-lock.json etc are too verbose
]);

// Directories to ignore entirely
const IGNORED_DIRS = [
  'node_modules', 'dist', 'build', '.git', '.next', 'out',
  'coverage', '.cache', '__pycache__', '.venv', 'venv',
  '.nyc_output', 'vendor', 'tmp', '.turbo',
];

// Directories / path prefixes to prioritise for content fetching
const PRIORITY_PATH_PREFIXES = [
  'src/', 'app/', 'pages/', 'lib/', 'components/', 'api/',
  'routes/', 'controllers/', 'models/', 'utils/', 'helpers/',
  'services/', 'hooks/', 'store/', 'context/',
];

// Priority standalone files
const PRIORITY_FILES = new Set([
  'package.json', 'pyproject.toml', 'requirements.txt', 'Cargo.toml',
  'go.mod', 'composer.json', 'Gemfile',
  'README.md', 'readme.md', 'README.rst',
  'next.config.js', 'next.config.mjs', 'next.config.ts',
  'vite.config.ts', 'vite.config.js',
  'tailwind.config.ts', 'tailwind.config.js',
  'drizzle.config.ts', 'prisma/schema.prisma',
  'main.py', 'app.py', 'server.py', 'index.py',
  'main.ts', 'index.ts', 'server.ts', 'app.ts',
  'main.js', 'index.js', 'server.js', 'app.js',
]);

// Max total characters (~80 KB) to keep within token limits
const MAX_TOTAL_CHARS = 80_000;
// Max individual file size to fetch (20 KB)
const MAX_FILE_CHARS = 20_000;
// Max number of files to fetch
const MAX_FILES = 60;

interface GitTreeItem {
  path: string;
  type: 'blob' | 'tree';
  size?: number;
  sha: string;
  url: string;
}

interface GitTreeResponse {
  tree: GitTreeItem[];
  truncated: boolean;
}

function getExtension(filePath: string): string {
  const lastSlash = filePath.lastIndexOf('/');
  const filename = filePath.slice(lastSlash + 1);
  const dotIndex = filename.lastIndexOf('.');
  if (dotIndex === -1) return '';
  return filename.slice(dotIndex).toLowerCase();
}

function isIgnored(filePath: string): boolean {
  const parts = filePath.split('/');
  for (const dir of IGNORED_DIRS) {
    if (parts.includes(dir)) return true;
  }
  return false;
}

function isBinary(filePath: string): boolean {
  return BINARY_EXTENSIONS.has(getExtension(filePath));
}

function isPriority(filePath: string): boolean {
  const filename = filePath.includes('/') ? filePath.split('/').pop()! : filePath;
  if (PRIORITY_FILES.has(filename) || PRIORITY_FILES.has(filePath)) return true;
  return PRIORITY_PATH_PREFIXES.some(prefix => filePath.startsWith(prefix));
}

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchRaw(url: string): Promise<string> {
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) {
    throw new Error(`GitHub fetch failed: ${res.status} ${res.statusText} — ${url}`);
  }
  return res.text();
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GitHub API error ${res.status}: ${body || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

/**
 * Parses "owner/repo" from a full GitHub URL.
 */
export function parseOwnerRepo(url: string): { owner: string; repo: string } {
  const parsed = new URL(url);
  const parts = parsed.pathname.split('/').filter(Boolean);
  if (parts.length < 2) throw new Error('Invalid GitHub repository URL');
  return { owner: parts[0], repo: parts[1] };
}

/**
 * Main export — fetches the file tree and aggregated content for a repository.
 * Returns a single string of `// path\n<content>\n\n` blocks.
 */
export async function fetchRepoContent(repoUrl: string): Promise<string> {
  const { owner, repo } = parseOwnerRepo(repoUrl);

  // 1. Get the full file tree (recursive)
  const treeUrl = `${GITHUB_API}/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;
  const treeData = await fetchJson<GitTreeResponse>(treeUrl);

  // 2. Filter blobs only; exclude ignored dirs & binary files
  const blobs = treeData.tree.filter(
    item =>
      item.type === 'blob' &&
      !isIgnored(item.path) &&
      !isBinary(item.path) &&
      (item.size === undefined || item.size < MAX_FILE_CHARS * 3) // bytes ≈ chars
  );

  // 3. Sort: priority files first, then alphabetically
  blobs.sort((a, b) => {
    const ap = isPriority(a.path) ? 0 : 1;
    const bp = isPriority(b.path) ? 0 : 1;
    if (ap !== bp) return ap - bp;
    return a.path.localeCompare(b.path);
  });

  // 4. Fetch content, respecting limits
  const chunks: string[] = [];
  let totalChars = 0;
  let fileCount = 0;

  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD`;

  for (const item of blobs) {
    if (fileCount >= MAX_FILES) break;
    if (totalChars >= MAX_TOTAL_CHARS) break;

    try {
      let content = await fetchRaw(`${rawBase}/${item.path}`);

      // Trim oversized files
      if (content.length > MAX_FILE_CHARS) {
        content = content.slice(0, MAX_FILE_CHARS) + '\n// ... (truncated)';
      }

      const chunk = `// ${item.path}\n${content}\n`;
      chunks.push(chunk);
      totalChars += chunk.length;
      fileCount++;
    } catch {
      // Skip files we can't fetch (e.g. submodules)
    }
  }

  if (chunks.length === 0) {
    throw new Error('No readable source files found in this repository.');
  }

  return chunks.join('\n');
}
