import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { C, F } from './theme';

export const ease = Easing.bezier(0.2, 0.7, 0.2, 1);

/* ---------- Fond persistant : indigo + motifs de bijoux qui dérivent ---------- */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 70% at 70% 30%, #2a3488 0%, ${C.ink} 50%, #0b0f30 100%)` }}>
      <AbsoluteFill style={{
        backgroundImage: `url(${staticFile('deco-gold.svg')})`, backgroundSize: '440px',
        backgroundPosition: `${-f * 0.25}px ${-f * 0.4}px`, opacity: 0.07,
      }} />
      <AbsoluteFill style={{ background: 'radial-gradient(60% 40% at 50% 100%, rgba(207,174,109,.14), transparent 70%)' }} />
    </AbsoluteFill>
  );
};

/* ---------- Entrée / sortie de scène ---------- */
export const Scene: React.FC<{ duration: number; children: React.ReactNode }> = ({ duration, children }) => {
  const f = useCurrentFrame();
  const inP = interpolate(f, [0, 14], [0, 1], { extrapolateRight: 'clamp', easing: ease });
  const outP = interpolate(f, [duration - 12, duration], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  return (
    <AbsoluteFill style={{ opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 40 - outP * 30}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

/* ---------- Titre de chapitre ---------- */
export const Caption: React.FC<{ n: string; eyebrow: string; title: React.ReactNode; sub?: string }> = ({ n, eyebrow, title, sub }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: f - d, fps, config: { damping: 200 } });
  const line = interpolate(f, [4, 30], [0, 70], { extrapolateRight: 'clamp', easing: ease });
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 86, color: C.ivory }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: s(2) }}>
        <span style={{ fontFamily: F.serif, fontSize: 30, color: C.gold }}>{n}</span>
        <span style={{ width: line, height: 1, background: C.gold }} />
        <span style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 17, letterSpacing: '0.3em', textTransform: 'uppercase', color: C.gold }}>{eyebrow}</span>
      </div>
      <div style={{
        fontFamily: F.serif, fontSize: 64, lineHeight: 1.08, marginTop: 22, letterSpacing: '-0.01em',
        opacity: s(6), transform: `translateY(${(1 - s(6)) * 26}px)`,
      }}>{title}</div>
      {sub && <div style={{
        fontFamily: F.sans, fontWeight: 300, fontSize: 25, lineHeight: 1.45, marginTop: 16, color: 'rgba(246,244,240,.72)', maxWidth: 860,
        opacity: s(12), transform: `translateY(${(1 - s(12)) * 18}px)`,
      }}>{sub}</div>}
    </div>
  );
};

export const Gold: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <em style={{ fontStyle: 'italic', background: C.goldGrad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{children}</em>
);

/* ---------- Fenêtre de navigateur ---------- */
export const BrowserFrame: React.FC<{
  top?: number; width?: number; height: number; url?: string; children: React.ReactNode; delay?: number;
}> = ({ top = 430, width = 960, height, url = 'bebesaran.gn', children, delay = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 18, mass: 0.9 } });
  return (
    <div style={{
      position: 'absolute', left: (1080 - width) / 2, top, width, height: height + 46, borderRadius: 22, overflow: 'hidden',
      background: '#fff', boxShadow: '0 50px 100px -30px rgba(0,0,0,.6), 0 0 0 1px rgba(207,174,109,.25)',
      transform: `translateY(${(1 - s) * 80}px) scale(${0.94 + 0.06 * s})`, opacity: Math.min(1, s * 1.4),
    }}>
      <div style={{ height: 46, background: '#eceae6', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 8 }}>
        {['#ff5f57', '#febc2e', '#28c840'].map(c => <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
        <div style={{
          margin: '0 auto', background: '#fff', borderRadius: 999, padding: '6px 26px', fontFamily: F.sans, fontSize: 15,
          color: '#555', display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#777" strokeWidth="2.4"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
          {url}
        </div>
        <span style={{ width: 52 }} />
      </div>
      <div style={{ position: 'relative', width, height, overflow: 'hidden', background: C.ivory }}>{children}</div>
    </div>
  );
};

/* ---------- Page capturée qui défile ---------- */
export const ScrollShot: React.FC<{
  src: string; srcWidth: number; width: number; from: number; to: number; start?: number; end: number;
}> = ({ src, srcWidth, width, from, to, start = 0, end }) => {
  const f = useCurrentFrame();
  const k = width / srcWidth;
  const y = interpolate(f, [start, end], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  return <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width, transform: `translateY(${-y * k}px)` }} />;
};

/* ---------- Séquence d'images (3D) ---------- */
export const Sequence3D: React.FC<{
  prefix: string; count: number; duration: number; width: number; zoom?: [number, number]; origin?: string;
}> = ({ prefix, count, duration, width, zoom = [1, 1], origin = '50% 50%' }) => {
  const f = useCurrentFrame();
  const i = Math.min(count - 1, Math.floor((f / duration) * count));
  const z = interpolate(f, [0, duration], zoom, { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  return (
    <Img src={staticFile(`captures/${prefix}-${String(i).padStart(3, '0')}.jpg`)}
      style={{ position: 'absolute', left: 0, top: 0, width, transform: `scale(${z})`, transformOrigin: origin }} />
  );
};

/* ---------- Bulle d'annotation ---------- */
export const Callout: React.FC<{ x: number; y: number; at: number; children: React.ReactNode; align?: 'left' | 'right' }> = ({ x, y, at, children, align = 'left' }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, mass: 0.7 } });
  if (f < at) return null;
  return (
    <div style={{
      position: 'absolute', left: align === 'left' ? x : undefined, right: align === 'right' ? 1080 - x : undefined, top: y,
      transform: `scale(${s})`, transformOrigin: align === 'left' ? 'left center' : 'right center', opacity: s,
      display: 'flex', alignItems: 'center', gap: 12, padding: '14px 24px 14px 18px', borderRadius: 999,
      background: C.goldGrad, color: C.ink, fontFamily: F.sans, fontWeight: 600, fontSize: 22,
      boxShadow: '0 18px 40px -12px rgba(0,0,0,.55)', whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: C.ink, boxShadow: `0 0 0 5px rgba(20,26,77,.18)` }} />
      {children}
    </div>
  );
};

/* ---------- Téléphone ---------- */
export const Phone: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 400 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 16 } });
  const w = 420, h = 860;
  return (
    <div style={{
      position: 'absolute', left: (1080 - w) / 2, top, width: w, height: h, borderRadius: 64, background: '#0b0d1f', padding: 14,
      boxShadow: '0 60px 120px -30px rgba(0,0,0,.7), 0 0 0 2px rgba(207,174,109,.35)',
      transform: `translateY(${(1 - s) * 120}px) rotate(${(1 - s) * -6}deg)`, opacity: Math.min(1, s * 1.5),
    }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 50, overflow: 'hidden', background: C.ivory }}>
        {children}
        <div style={{ position: 'absolute', top: 12, left: '50%', marginLeft: -60, width: 120, height: 32, borderRadius: 20, background: '#0b0d1f' }} />
      </div>
    </div>
  );
};

/* ---------- Barre de progression ---------- */
export const Progress: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, bottom: 0, height: 5, width: `${(f / total) * 100}%`, background: C.goldGrad }} />;
};
