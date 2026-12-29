import { appendMediaCacheBuster, isSignedMediaUrl } from './media-url.utils';

describe('media URL utilities', () => {
  it('recognizes Railway/S3 presigned URLs', () => {
    expect(isSignedMediaUrl('https://storage.example/object?X-Amz-Expires=3600&X-Amz-Signature=x')).toBeTrue();
  });

  it('does not modify a complete presigned URL', () => {
    const url = 'https://storage.example/object?X-Amz-Expires=3600&X-Amz-Signature=x';
    expect(appendMediaCacheBuster(url, 'build-1')).toBe(url);
  });

  it('keeps legacy/public cache busting behavior', () => {
    expect(appendMediaCacheBuster('/media/logo.png', 'build-1')).toBe('/media/logo.png?v=build-1');
  });
});
