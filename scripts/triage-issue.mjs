import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const UPSTREAM_REPO = "sameerasw/my-internet";
const UPSTREAM_BRANCH = "main";
const UPSTREAM_RAW = `https://raw.githubusercontent.com/${UPSTREAM_REPO}/${UPSTREAM_BRANCH}`;
const STYLE_TITLE = /^\[STYLE\]\s+(\S+)\s*$/i;
const LABEL_AUTO_PR = "auto-pr";
const LABEL_NEEDS_ATTENTION = "NeedsAttention";

function repoRootFrom(cwd = process.cwd()) {
  return path.resolve(cwd);
}

function loadSiteApi(root) {
  const source = fs.readFileSync(path.join(root, "scripts/sites.js"), "utf8");
  return new Function(`${source}; return { SITE_META, matchSiteFromHostname, normalizeHostname };`)();
}

export function parseStyleHost(title = "", body = "") {
  const fromTitle = String(title).match(STYLE_TITLE)?.[1];
  const fromPopup = String(body).match(/^\*\*URL:\*\*\s+https?:\/\/([^/\s?#]+)/im)?.[1];
  const host = normalizeHost(fromTitle ?? fromPopup);
  // Only pass a hostname to the agent, never arbitrary issue text or a page URL.
  const labels = host.split(".");
  if (host.length > 253 || labels.length < 2 || !/^[a-z]/.test(labels.at(-1))) return null;
  if (["localhost", "local", "internal", "home.arpa"].some((suffix) => host.endsWith(`.${suffix}`))) return null;
  return labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) ? host : null;
}

export function normalizeHost(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/^www\./i, "")
    .toLowerCase();
}

export function hostLookupCandidates(host) {
  const normalized = normalizeHost(host);
  if (!normalized) return [];
  const parts = normalized.split(".").filter(Boolean);
  const candidates = [normalized];
  while (parts.length > 2) {
    parts.shift();
    candidates.push(parts.join("."));
  }
  return [...new Set(candidates)];
}

export function parseFeatureBlocks(css) {
  const text = String(css || "");
  const headers = [];
  const re = /\/\*\s*([\s\S]*?)\s*\*\//g;
  let match;
  while ((match = re.exec(text))) {
    headers.push({
      idText: match[1].replace(/\s+/g, " ").trim(),
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  if (headers.length === 0) {
    const cssOnly = text.trim();
    return cssOnly ? [{ id: "site", description: "", css: cssOnly }] : [];
  }

  const blocks = [];
  const lead = text.slice(0, headers[0].start).trim();
  if (lead) blocks.push({ id: "ungrouped", description: "", css: lead });

  for (let i = 0; i < headers.length; i++) {
    const header = headers[i];
    const next = headers[i + 1];
    const body = text.slice(header.end, next ? next.start : text.length).trim();
    const dollar = header.idText.indexOf("$");
    const id = (dollar >= 0 ? header.idText.slice(0, dollar) : header.idText).trim();
    const description = dollar >= 0 ? header.idText.slice(dollar + 1).trim() : "";
    blocks.push({ id, description, css: body });
  }
  return blocks;
}

export function isTransparencyFeature(block) {
  return /transparenc/i.test(`${block?.id || ""} ${block?.description || ""}`);
}

export function portableFeatures(blocks) {
  return (blocks || []).filter((block) => !isTransparencyFeature(block) && String(block.css || "").trim());
}

function invertCssMapping(mapping) {
  const byHost = new Map();
  for (const [file, hosts] of Object.entries(mapping || {})) {
    for (const host of hosts || []) {
      const normalized = normalizeHost(String(host).replace(/^[-+]/, ""));
      if (normalized) byHost.set(normalized, file);
    }
  }
  return byHost;
}

function fileNameCandidates(host) {
  return [`${host}.css`, `+${host}.css`, `-${host}.css`];
}

async function fetchText(file, fetchImpl) {
  const headers = { "User-Agent": "ChroMods-issue-triage", Accept: "application/vnd.github.raw+json" };
  const get = (url) => fetchImpl(url, { headers, signal: AbortSignal.timeout(10000) });
  let response;
  try {
    response = await get(`${UPSTREAM_RAW}/${file}`);
  } catch {
    // A failed raw download can still be available through GitHub's Contents API.
  }
  if (!response || response.status === 429 || response.status >= 500) {
    response = await get(`https://api.github.com/repos/${UPSTREAM_REPO}/contents/${file}?ref=${UPSTREAM_BRANCH}`);
  }
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Upstream stylesheet lookup failed (HTTP ${response.status})`);
  return response.text();
}

export async function findUpstreamStyles(host, { fetchImpl = fetch } = {}) {
  const mappingJson = await fetchText("css-mapping.json", fetchImpl);
  let mapped = new Map();
  if (mappingJson) {
    try {
      mapped = invertCssMapping(JSON.parse(mappingJson));
    } catch {
      mapped = new Map();
    }
  }

  for (const candidate of hostLookupCandidates(host)) {
    const mappedFile = mapped.get(candidate);
    const names = mappedFile ? [mappedFile, ...fileNameCandidates(candidate)] : fileNameCandidates(candidate);
    for (const fileName of names) {
      const relative = `websites/${fileName}`;
      const css = await fetchText(relative, fetchImpl);
      if (css != null) {
        return {
          host: candidate,
          file: relative,
          url: `${UPSTREAM_RAW}/${relative}`,
          css,
        };
      }
    }
  }
  return null;
}

function isExactPortedHost(host, siteApi) {
  const normalized = siteApi.normalizeHostname(host);
  const site = siteApi.matchSiteFromHostname(normalized);
  if (!site) return false;
  if (site.hostnamePattern && site.hostnamePattern.test(normalized)) return true;
  return site.hostnames.includes(normalized);
}

function existingLabels(labels) {
  if (!labels) return [];
  if (Array.isArray(labels)) {
    return labels.map((label) => (typeof label === "string" ? label : label?.name)).filter(Boolean);
  }
  return String(labels)
    .split(",")
    .map((label) => label.trim())
    .filter(Boolean);
}

export async function classifyIssue(
  { title = "", body = "", labels = [], state, pull_request, author_association } = {},
  { root = repoRootFrom(), fetchImpl = fetch, manual = false } = {}
) {
  if (pull_request || (state && state !== "open")) {
    return { verdict: "skip", reason: "not-open-issue" };
  }
  const labelNames = existingLabels(labels);
  if (labelNames.includes(LABEL_AUTO_PR)) {
    return {
      verdict: "skip",
      reason: "already-queued",
    };
  }

  const siteApi = loadSiteApi(root);
  const host = parseStyleHost(title, body);
  if (!host) {
    return {
      verdict: "complex",
      reason: "not-style-request",
      label: LABEL_NEEDS_ATTENTION,
      comment:
        "This issue needs review. Automatic styling requests use `[STYLE] example.com`.",
    };
  }

  if (isExactPortedHost(host, siteApi)) {
    const site = siteApi.matchSiteFromHostname(host);
    return {
      verdict: "skip",
      reason: "already-ported",
      host,
      siteId: site?.id,
      comment: `ChroMods already covers **${host}** (${site?.title || site?.id}). I'm not opening another port PR.`,
    };
  }

  // A public issue must not give its author access to a maintainer's local agent.
  if (!manual && author_association !== "OWNER") {
    return {
      verdict: "complex",
      reason: "needs-approval",
      host,
      label: LABEL_NEEDS_ATTENTION,
      comment: `A maintainer can run **Issue triage** manually to approve styling **${host}**.`,
    };
  }

  const upstream = await findUpstreamStyles(host, { fetchImpl });
  if (!upstream) {
    return {
      verdict: "original",
      reason: "no-upstream-css",
      host,
      label: LABEL_AUTO_PR,
      comment: `Queued **${host}** in T3 Code for an original style. Upstream has no matching stylesheet.`,
    };
  }

  const features = portableFeatures(parseFeatureBlocks(upstream.css));
  if (features.length === 0) {
    return {
      verdict: "complex",
      reason: "transparency-only",
      host,
      upstreamFile: upstream.file,
      upstreamUrl: upstream.url,
      label: LABEL_NEEDS_ATTENTION,
      comment: `Upstream CSS for **${host}** is only Zen transparency, which ChroMods does not port. Labeled **NeedsAttention**.`,
    };
  }

  return {
    verdict: "simple",
    reason: "style-port",
    host,
    upstreamFile: upstream.file,
    upstreamUrl: upstream.url,
    portableFeatures: features.map((feature) => feature.id),
    label: LABEL_AUTO_PR,
    comment: `Queued **${host}** in T3 Code for a port from [my-internet](https://github.com/sameerasw/my-internet).`,
  };
}

export function buildT3Request(issue, classification) {
  if (!Number.isSafeInteger(issue.number) || issue.number < 1) throw new Error("Invalid issue number");
  if (classification.label !== LABEL_AUTO_PR) throw new Error("Issue is not eligible for T3 Code");
  const source = classification.verdict === "original" ? "original" : classification.upstreamFile;
  if (source !== "original" && !/^websites\/[+-]?[a-z0-9._-]+\.css$/i.test(source)) {
    throw new Error("Invalid upstream stylesheet path");
  }
  return {
    repository: "T3lluz/ChroMods",
    issue_number: issue.number,
    updated_at: issue.updated_at,
    host: classification.host,
    source,
  };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (!key.startsWith("--")) continue;
    const name = key.slice(2);
    const value = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
    args[name] = value;
  }
  return args;
}

function readIssueInput(args) {
  if (args["issue-json"]) {
    return JSON.parse(fs.readFileSync(args["issue-json"], "utf8"));
  }
  return {
    number: Number(args["issue-number"] || args.number),
    title: args.title || "",
    body: args.body || "",
    url: args["issue-url"] || "",
    labels: args.labels || "",
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = args.root ? path.resolve(args.root) : repoRootFrom();
  const issue = readIssueInput(args);
  const classification = await classifyIssue(issue, {
    root,
    manual: process.env.GITHUB_EVENT_NAME === "workflow_dispatch",
  });
  if (classification.label === LABEL_AUTO_PR) {
    classification.request = buildT3Request(issue, classification);
  }

  const json = JSON.stringify(classification, null, 2);
  if (args.out) fs.writeFileSync(args.out, json);
  process.stdout.write(json + "\n");
}

const isCli =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isCli) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
