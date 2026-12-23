export function pageFiles(options?: { at?: string; home?: string }): Promise<Record<'index.html' | 'page.js' | 'page.css' | 'icon.svg' | 'NOTICE.txt', string>>;
