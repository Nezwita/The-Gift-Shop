export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://curatedcities.com').replace(/\/$/, '');

export const absoluteUrl = (pathname: string) => `${SITE_URL}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
