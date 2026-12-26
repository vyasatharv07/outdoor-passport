import type { CSSProperties } from 'react';

export function Icon({ name, size = 20, style }: { name: 'mountain' | 'layers' | 'arrow' | 'expand' | 'crosshair' | 'check' | 'close' | 'download' | 'info' | 'north'; size?: number; style?: CSSProperties }) {
  const paths = {
    mountain: <><path d="m2 19 7-12 4 6 3-4 6 10H2Z"/><path d="m6 12 3 2 3-2m2 0 2 2 2-1"/></>,
    layers: <><path d="m12 3 10 6-10 6L2 9l10-6Z"/><path d="m2 13 10 6 10-6M2 17l10 6 10-6"/></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
    expand: <><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></>,
    crosshair: <><circle cx="12" cy="12" r="7"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="1"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    close: <path d="m6 6 12 12M6 18 18 6"/>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></>,
    north: <><path d="m12 2 7 18-7-4-7 4 7-18Z"/><path d="M12 2v14"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>{paths[name]}</svg>;
}
