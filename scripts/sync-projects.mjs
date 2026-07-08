import { execFileSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";
import YAML from "yaml";

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, "project-workbench.config.json");
const USER_HOME = "C:\\Users\\USER";

const stageOrder = {
  usable: 0,
  in_progress: 1,
  setup: 2,
  planned: 3,
  paused: 4,
  archived: 5,
};

const config = JSON.parse(await fs.readFile(CONFIG_PATH, "utf8"));
const metadataPaths = [];
const seenRoots = new Set();

for (const root of config.roots) {
  await scanDirectory(root.path, root.maxDepth, 0);
}

const projects = await Promise.all(metadataPaths.map((metadataPath) => buildProjectRecord(metadataPath)));
const duplicateIds = findDuplicates(projects.map((project) => project.id));

if (duplicateIds.length > 0) {
  throw new Error(`Duplicate project ids: ${duplicateIds.join(", ")}`);
}

projects.sort((left, right) => {
  const order = (stageOrder[left.stage] ?? 99) - (stageOrder[right.stage] ?? 99);
  if (order !== 0) {
    return order;
  }

  return left.name.localeCompare(right.name, "ja");
});

const output = {
  generatedAt: new Date().toISOString(),
  projectCount: projects.length,
  projects,
};

const outputFile = path.join(ROOT, config.outputFile);
await fs.mkdir(path.dirname(outputFile), { recursive: true });
await fs.writeFile(outputFile, `${JSON.stringify(output, null, 2)}\n`, "utf8");

console.log(`Wrote ${projects.length} projects to ${outputFile}`);

async function scanDirectory(directoryPath, maxDepth, depth) {
  const baseName = path.basename(directoryPath);
  if (config.excludeNames.includes(baseName)) {
    return;
  }

  const metadataPath = await findMetadataFile(directoryPath);
  if (metadataPath) {
    const resolvedRoot = await fs.realpath(directoryPath);
    if (!seenRoots.has(resolvedRoot)) {
      seenRoots.add(resolvedRoot);
      metadataPaths.push(metadataPath);
    }
    return;
  }

  if (depth >= maxDepth) {
    return;
  }

  let entries;
  try {
    entries = await fs.readdir(directoryPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }

    if (config.excludeNames.includes(entry.name)) {
      continue;
    }

    await scanDirectory(path.join(directoryPath, entry.name), maxDepth, depth + 1);
  }
}

async function findMetadataFile(directoryPath) {
  for (const fileName of config.metadataFiles) {
    const candidate = path.join(directoryPath, fileName);
    try {
      const stat = await fs.stat(candidate);
      if (stat.isFile()) {
        return candidate;
      }
    } catch {
      continue;
    }
  }

  return null;
}

async function buildProjectRecord(metadataPath) {
  const rootDir = path.dirname(metadataPath);
  const raw = await fs.readFile(metadataPath, "utf8");
  const metadata = metadataPath.endsWith(".json") ? JSON.parse(raw) : YAML.parse(raw);
  validateMetadata(metadata, metadataPath);

  const stat = await fs.stat(metadataPath);
  const git = readGit(rootDir);
  const repoUrl = git.repoUrl ?? null;
  const visibility = repoUrl ? "public" : "local-only";

  return {
    ...metadata,
    sourcePathLabel: toSourceLabel(rootDir),
    metadataUpdatedAt: stat.mtime.toISOString(),
    hasGitHubRepo: Boolean(repoUrl),
    repoUrl,
    visibility,
    git: {
      available: git.available,
      branch: git.branch ?? null,
      dirty: git.dirty ?? false,
      lastCommitAt: git.lastCommitAt ?? null,
    },
  };
}

function validateMetadata(metadata, metadataPath) {
  if (!metadata.id || !metadata.name || !metadata.summary) {
    throw new Error(`Invalid metadata: ${metadataPath}`);
  }

  if (!Array.isArray(metadata.platforms) || !Array.isArray(metadata.tags)) {
    throw new Error(`Invalid platforms/tags: ${metadataPath}`);
  }

  if (!metadata.usage || !Array.isArray(metadata.usage.entrypoints) || !Array.isArray(metadata.usage.quickStart)) {
    throw new Error(`Invalid usage block: ${metadataPath}`);
  }
}

function toSourceLabel(rootDir) {
  if (rootDir.startsWith(USER_HOME)) {
    const relative = path.relative(USER_HOME, rootDir);
    return relative.length === 0 ? "." : relative.replaceAll("\\", "/");
  }

  return rootDir;
}

function readGit(rootDir) {
  if (!isGitRepo(rootDir)) {
    return { available: false };
  }

  try {
    const status = runGit(rootDir, ["status", "--short", "--branch"]);
    const branchLine = status.split(/\r?\n/, 1)[0] ?? "";
    const branch = branchLine.replace(/^##\s*/, "").split("...")[0]?.trim() || null;
    const dirty = status.split(/\r?\n/).slice(1).some((line) => line.trim().length > 0);
    const lastCommitAt = runGit(rootDir, ["log", "-1", "--format=%cI"]).trim() || null;
    const remoteUrl = normalizeGitRemote(runGit(rootDir, ["remote", "get-url", "origin"]).trim());

    return {
      available: true,
      branch,
      dirty,
      lastCommitAt,
      repoUrl: remoteUrl,
    };
  } catch {
    return { available: false };
  }
}

function isGitRepo(rootDir) {
  try {
    runGit(rootDir, ["rev-parse", "--is-inside-work-tree"]);
    return true;
  } catch {
    return false;
  }
}

function runGit(rootDir, args) {
  return execFileSync("git", ["-c", "safe.directory=*", "-C", rootDir, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function normalizeGitRemote(remoteUrl) {
  if (!remoteUrl) {
    return null;
  }

  if (remoteUrl.startsWith("git@github.com:")) {
    return `https://github.com/${remoteUrl.slice("git@github.com:".length).replace(/\.git$/, "")}`;
  }

  if (remoteUrl.startsWith("https://github.com/")) {
    return remoteUrl.replace(/\.git$/, "");
  }

  return remoteUrl;
}

function findDuplicates(values) {
  const counts = new Map();
  const duplicates = [];

  for (const value of values) {
    const next = (counts.get(value) ?? 0) + 1;
    counts.set(value, next);
    if (next === 2) {
      duplicates.push(value);
    }
  }

  return duplicates;
}
