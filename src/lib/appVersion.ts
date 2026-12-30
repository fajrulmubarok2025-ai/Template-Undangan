export const GITHUB_REPO = 'fajrulmubarok2025-ai/Template-Undangan';
export const GITHUB_RELEASES_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;

// Reads version injected at build time (by GitHub Actions VITE_APP_VERSION), defaults to 1.0.0 in web preview
export const CURRENT_APP_VERSION: string =
  (import.meta.env.VITE_APP_VERSION as string | undefined)?.trim() || '1.0.0';

export interface ReleaseCheckResult {
  status: 'up-to-date' | 'update-available' | 'no-release' | 'rate-limited' | 'error';
  currentVersion: string;
  latestVersion?: string;
  releaseUrl?: string;
  apkDownloadUrl?: string;
  releaseNotes?: string;
  publishedAt?: string;
}

function parseVersionParts(raw: string): number[] {
  return raw
    .replace(/^v/i, '')
    .split('.')
    .map((p) => {
      const n = parseInt(p, 10);
      return Number.isFinite(n) ? n : 0;
    });
}

export function isNewerVersion(latest: string, current: string): boolean {
  const a = parseVersionParts(latest);
  const b = parseVersionParts(current);
  const maxLen = Math.max(a.length, b.length);
  for (let i = 0; i < maxLen; i++) {
    const av = a[i] || 0;
    const bv = b[i] || 0;
    if (av > bv) return true;
    if (av < bv) return false;
  }
  return false;
}

export async function checkLatestApkRelease(): Promise<ReleaseCheckResult> {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (res.status === 404) {
      return {
        status: 'no-release',
        currentVersion: CURRENT_APP_VERSION,
        releaseUrl: `https://github.com/${GITHUB_REPO}/releases`,
      };
    }
    if (res.status === 403 || res.status === 429) {
      return {
        status: 'rate-limited',
        currentVersion: CURRENT_APP_VERSION,
        releaseUrl: GITHUB_RELEASES_URL,
      };
    }
    if (!res.ok) {
      return {
        status: 'error',
        currentVersion: CURRENT_APP_VERSION,
        releaseUrl: GITHUB_RELEASES_URL,
      };
    }
    const data = (await res.json()) as {
      tag_name?: string;
      html_url?: string;
      body?: string;
      published_at?: string;
      assets?: { name?: string; browser_download_url?: string }[];
    };
    const tag = (data.tag_name || '').trim();
    const latestVersion = tag.replace(/^v/i, '') || CURRENT_APP_VERSION;
    const apkAsset = (data.assets || []).find(
      (a) =>
        typeof a.name === 'string' &&
        a.name.toLowerCase().endsWith('.apk') &&
        typeof a.browser_download_url === 'string' &&
        a.browser_download_url.startsWith('https://github.com/')
    );
    const safeHtmlUrl =
      typeof data.html_url === 'string' && data.html_url.startsWith('https://github.com/')
        ? data.html_url
        : GITHUB_RELEASES_URL;

    return {
      status: isNewerVersion(latestVersion, CURRENT_APP_VERSION)
        ? 'update-available'
        : 'up-to-date',
      currentVersion: CURRENT_APP_VERSION,
      latestVersion,
      releaseUrl: safeHtmlUrl,
      apkDownloadUrl: apkAsset?.browser_download_url,
      releaseNotes: (data.body || '').slice(0, 320),
      publishedAt: data.published_at,
    };
  } catch {
    return { status: 'error', currentVersion: CURRENT_APP_VERSION };
  }
}
