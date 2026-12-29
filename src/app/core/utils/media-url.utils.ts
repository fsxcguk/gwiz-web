/** Returns true when adding query parameters would invalidate a presigned URL. */
export function isSignedMediaUrl(url: string | null | undefined): boolean {
  return !!url && /[?&]X-Amz-(?:Credential|Expires|Signature)=/i.test(url);
}

/** Preserve complete presigned URLs; only legacy/public URLs get a cache buster. */
export function appendMediaCacheBuster(url: string, value: string): string {
  if (!url || isSignedMediaUrl(url)) {
    return url;
  }

  const joiner = url.includes('?') ? '&' : '?';
  return `${url}${joiner}v=${encodeURIComponent(value)}`;
}
