import fs from 'node:fs';
import path from 'node:path';
import { blogPosts } from '../src/data/blogData.js';
import { autoPublishedBlogs as existingAutoPosts } from '../src/data/autoPublishedBlogs.js';

const ROOT_DIR = process.cwd();
const QUEUE_PATH = path.join(ROOT_DIR, 'src/data/scheduledBlogQueue.json');
const AUTO_JS_PATH = path.join(ROOT_DIR, 'src/data/autoPublishedBlogs.js');

function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function formatReadableMonthYear(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(dt);
}

function parseArgs(argv) {
  const opts = {
    limit: 1,
    date: getTodayIST(),
    dryRun: false,
    statusOnly: false,
    fifoNext: false
  };
  for (const arg of argv) {
    if (arg.startsWith('--limit=')) {
      opts.limit = Math.max(1, Math.min(2, Number(arg.split('=')[1]) || 1));
    } else if (arg.startsWith('--date=')) {
      opts.date = arg.split('=')[1];
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--status') {
      opts.statusOnly = true;
    } else if (arg === '--next') {
      opts.fifoNext = true;
    }
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
const queue = fs.existsSync(QUEUE_PATH)
  ? JSON.parse(fs.readFileSync(QUEUE_PATH, 'utf8'))
  : [];

if (opts.statusOnly) {
  const due = queue.filter((q) => (q.scheduledDate || '9999-12-31') <= opts.date);
  console.log(`Total existing published posts: ${blogPosts.length}`);
  console.log(`Auto-published posts so far: ${existingAutoPosts.length}`);
  console.log(`Queued upcoming posts: ${queue.length}`);
  console.log(`Posts due on or before ${opts.date}: ${due.length}`);
  if (queue.length > 0) {
    console.log(`Next queued post: ${queue[0].scheduledDate} -> ${queue[0].slug}`);
  }
  process.exit(0);
}

const existingSlugs = new Set(blogPosts.map((p) => p.slug));
const cleanQueue = queue.filter((q) => !existingSlugs.has(q.slug));

// Sort eligible posts chronologically by scheduledDate so oldest queued post publishes first
const sortedQueue = [...cleanQueue].sort((a, b) =>
  (a.scheduledDate || '').localeCompare(b.scheduledDate || '')
);
const eligiblePosts = opts.fifoNext
  ? sortedQueue
  : sortedQueue.filter((q) => (q.scheduledDate || opts.date) <= opts.date);

const toPublish = eligiblePosts.slice(0, opts.limit);

if (toPublish.length === 0) {
  console.log(`No queued posts due for ${opts.date}. Remaining in queue: ${cleanQueue.length}.`);
  process.exit(0);
}

const publishSlugs = new Set(toPublish.map((p) => p.slug));
const remainingQueue = cleanQueue.filter((q) => !publishSlugs.has(q.slug));

const formattedToPublish = toPublish.map((post) => {
  const { scheduledDate, slot, ...rest } = post;
  const isoDate = opts.date;
  const monthYear = formatReadableMonthYear(isoDate);
  return {
    ...rest,
    publishedAt: rest.publishedAt || monthYear,
    lastUpdated: rest.lastUpdated || monthYear,
    isoPublishedAt: isoDate,
    isoUpdatedAt: isoDate
  };
});

// Prepend newest posts at top of autoPublishedBlogs so they appear directly under featured #1 post
const updatedAutoPosts = [...formattedToPublish.reverse(), ...existingAutoPosts];

if (opts.dryRun) {
  console.log(`[DRY RUN] Would publish ${toPublish.length} post(s):`);
  toPublish.forEach((p) => console.log(`  - ${p.slug} (scheduled: ${p.scheduledDate})`));
  process.exit(0);
}

const autoJsContent = `// Automatically managed by scripts/publish-scheduled-posts.mjs
// Newly scheduled articles published via daily automation appear here (placed right below featured #1 Wise Care 365 Pro).
export const autoPublishedBlogs = ${JSON.stringify(updatedAutoPosts, null, 2)};
`;

fs.writeFileSync(AUTO_JS_PATH, autoJsContent, 'utf8');
fs.writeFileSync(QUEUE_PATH, `${JSON.stringify(remainingQueue, null, 2)}\n`, 'utf8');

console.log(`Published ${toPublish.length} post(s) for ${opts.date}:`);
toPublish.forEach((p) => console.log(`  + /blog/${p.slug}`));
console.log(`Remaining queued posts: ${remainingQueue.length}`);
