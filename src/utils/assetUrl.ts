export function getBasePath(): string {
  const baseRaw =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : '/';

  const withLeading = baseRaw.startsWith('/') ? baseRaw : `/${baseRaw}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;

  const normalizedBase = getBasePath();
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
}

export function stripBasePath(pathname: string, base: string = getBasePath()): string {
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  if (!normalizedBase) return pathname || '/';
  if (pathname === normalizedBase || pathname === `${normalizedBase}/`) return '/';
  if (pathname.startsWith(`${normalizedBase}/`)) {
    return pathname.slice(normalizedBase.length) || '/';
  }
  return pathname || '/';
}

export function withBasePath(route: string, base: string = getBasePath()): string {
  const [rawPath, searchPart] = route.split('?');
  const normalizedPath = rawPath
    ? rawPath.startsWith('/')
      ? rawPath
      : `/${rawPath}`
    : '/';
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const fullPath =
    normalizedPath === '/'
      ? normalizedBase
        ? `${normalizedBase}/`
        : '/'
      : `${normalizedBase}${normalizedPath}`;
  return searchPart ? `${fullPath}?${searchPart}` : fullPath;
}

