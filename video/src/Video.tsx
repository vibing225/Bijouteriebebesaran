import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AUTHOR, AUTHOR_CONTACT, MUSIC, MUSIC_VOLUME, VOICEOVER } from './config';
import { Background, BrowserFrame, Callout, Caption, ease, Gold, Phone, Progress, Scene, ScrollShot, Sequence3D } from './components';
import { C, F } from './theme';

/* Découpage (30 i/s) — voir voiceover.md pour le texte de chaque scène */
export const SCENES = [
  { id: 'intro', from: 0, dur: 135 },
  { id: 'hero', from: 135, dur: 210 },
  { id: 'selection', from: 345, dur: 240 },
  { id: 'product', from: 585, dur: 240 },
  { id: 'viewer', from: 825, dur: 180 },
  { id: 'saran', from: 1005, dur: 240 },
  { id: 'guide', from: 1245, dur: 180 },
  { id: 'mobile', from: 1425, dur: 180 },
  { id: 'dashboard', from: 1605, dur: 300 },
  { id: 'outro', from: 1905, dur: 195 },
] as const;
export const TOTAL = 2100;

const W = 960;              // largeur de la fenêtre navigateur
const K = W / 1440;         // échelle des captures bureau
const PAGE_H = 800;         // hauteur visible pour les pages qui défilent
const SEQ_H = Math.round(900 * K);   // 600 : séquences 3D
const SEQ_TOP = 545;

/* ---------- 1. Intro ---------- */
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = interpolate(f, [8, 60], [0, 1], { extrapolateRight: 'clamp', easing: ease });
  const line = interpolate(f, [50, 85], [0, 260], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const sub = spring({ frame: f - 62, fps, config: { damping: 200 } });
  const tag = spring({ frame: f - 82, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', color: C.ivory, textAlign: 'center' }}>
      <div style={{
        fontFamily: F.serif, fontWeight: 500, fontSize: 104, textTransform: 'uppercase',
        letterSpacing: `${0.55 - 0.3 * reveal}em`, paddingLeft: `${0.55 - 0.3 * reveal}em`,
        opacity: reveal, filter: `blur(${(1 - reveal) * 14}px)`,
      }}>Bébé Saran</div>
      <div style={{ width: line, height: 1.5, background: C.goldGrad, margin: '34px 0 30px' }} />
      <div style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 21, letterSpacing: '0.5em', textTransform: 'uppercase', color: C.gold, opacity: sub, paddingLeft: '0.5em' }}>
        Haute Joaillerie · Conakry
      </div>
      <div style={{ fontFamily: F.serif, fontStyle: 'italic', fontSize: 52, marginTop: 56, opacity: tag, transform: `translateY(${(1 - tag) * 20}px)` }}>
        <Gold>désormais en ligne</Gold>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 2. Héros 3D ---------- */
const Hero: React.FC<{ dur: number }> = ({ dur }) => (
  <>
    <Caption n="01" eyebrow="Première impression" title={<>Une vitrine <Gold>en 3D</Gold></>}
      sub="L’or et les diamants rendus en temps réel, dès l’arrivée sur le site." />
    <BrowserFrame top={SEQ_TOP} height={SEQ_H} delay={4}>
      <Sequence3D prefix="hero" count={150} duration={dur} width={W} zoom={[1, 1.16]} origin="74% 56%" />
    </BrowserFrame>
  </>
);

/* ---------- 3. Sélection ---------- */
const Selection: React.FC<{ dur: number }> = ({ dur }) => (
  <>
    <Caption n="02" eyebrow="Collections" title={<>Ses vraies <Gold>pièces</Gold></>}
      sub="Photos, prix en francs guinéens, nouveautés et pièces d’exception." />
    <BrowserFrame height={PAGE_H} delay={4}>
      <ScrollShot src="captures/home-full.jpg" srcWidth={1440} width={W} from={1000} to={1640} start={20} end={dur - 30} />
    </BrowserFrame>
  </>
);

/* ---------- 4. Fiche produit ---------- */
const Product: React.FC<{ dur: number }> = ({ dur }) => (
  <>
    <Caption n="03" eyebrow="Fiche produit" title={<>Commander en <Gold>deux clics</Gold></>}
      sub="Panier, paiement mobile, ou commande directe sur WhatsApp." />
    <BrowserFrame height={PAGE_H} delay={4}>
      <ScrollShot src="captures/product-full.jpg" srcWidth={1440} width={W} from={90} to={260} start={10} end={60} />
    </BrowserFrame>
    <Callout x={1040} y={700} at={50} align="right">Ajouter au panier</Callout>
    <Callout x={1040} y={850} at={85} align="right">Commande sur WhatsApp</Callout>
    <Callout x={44} y={1110} at={120}>Orange Money · MTN MoMo · boutique</Callout>
  </>
);

/* ---------- 5. Visionneuse 360° ---------- */
const Viewer: React.FC<{ dur: number }> = ({ dur }) => (
  <>
    <Caption n="04" eyebrow="Visionneuse" title={<>Chaque bijou <Gold>à 360</Gold><span style={{ fontFamily: F.sans, fontWeight: 300, color: C.gold }}>°</span></>}
      sub="Sans photo, le bijou se découvre en 3D, sous tous les angles." />
    <BrowserFrame top={SEQ_TOP} height={SEQ_H} delay={4}>
      <Sequence3D prefix="viewer" count={120} duration={dur} width={W} zoom={[1.05, 1.5]} origin="28% 62%" />
    </BrowserFrame>
  </>
);

/* ---------- 6. Saran ---------- */
const Saran: React.FC<{ dur: number }> = ({ dur }) => (
  <>
    <Caption n="05" eyebrow="La fondatrice" title={<>Saran Sidibé, <Gold>au cœur</Gold> de la marque</>}
      sub="Son parcours, ses valeurs et sa sélection." />
    <BrowserFrame height={PAGE_H} delay={4}>
      <ScrollShot src="captures/saran-full.jpg" srcWidth={1440} width={W} from={100} to={1820} start={40} end={dur - 20} />
    </BrowserFrame>
  </>
);

/* ---------- 7. Guide & boutiques ---------- */
const Guide: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const swap = interpolate(f, [92, 108], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <Caption n="06" eyebrow="Conseils & boutiques" title={<>Guider, <Gold>rassurer</Gold></>}
        sub="Guide de l’or, tailles de bague, entretien, adresses et contact." />
      <BrowserFrame height={PAGE_H} delay={4}>
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - swap }}>
          <ScrollShot src="captures/guide-full.jpg" srcWidth={1440} width={W} from={100} to={2150} start={10} end={100} />
        </div>
        <div style={{ position: 'absolute', inset: 0, opacity: swap }}>
          <ScrollShot src="captures/boutiques-full.jpg" srcWidth={1440} width={W} from={100} to={900} start={105} end={dur - 10} />
        </div>
      </BrowserFrame>
    </>
  );
};

/* ---------- 8. Mobile ---------- */
const Mobile: React.FC<{ dur: number }> = ({ dur }) => (
  <>
    <Caption n="07" eyebrow="Mobile" title={<>Pensé pour <Gold>le téléphone</Gold></>} />
    <Phone top={330}>
      <ScrollShot src="captures/mobile-full.jpg" srcWidth={780} width={392} from={0} to={4300} start={25} end={dur - 15} />
    </Phone>
  </>
);

/* ---------- 9. Tableau de bord ---------- */
const Dashboard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [118, 132], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b = interpolate(f, [118, 132, 208, 222], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const c = interpolate(f, [208, 222], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <Caption n="08" eyebrow="Tableau de bord" title={<>Une gestion <Gold>sur mesure</Gold></>}
        sub="Ventes, commandes, stock, boutiques : tout se gère en quelques secondes." />
      <BrowserFrame height={PAGE_H} delay={4} url="bebesaran.gn/gestion">
        <div style={{ position: 'absolute', inset: 0, opacity: a }}><Img src={staticFile('captures/dash-overview.jpg')} style={{ width: W }} /></div>
        <div style={{ position: 'absolute', inset: 0, opacity: b }}><Img src={staticFile('captures/dash-orders.jpg')} style={{ width: W }} /></div>
        <div style={{ position: 'absolute', inset: 0, opacity: c }}>
          <ScrollShot src="captures/dash-products.jpg" srcWidth={1440} width={W} from={0} to={300} start={225} end={dur - 10} />
        </div>
      </BrowserFrame>
      <Sequence from={0} durationInFrames={118}>
        <Callout x={70} y={680} at={28}>Ventes du mois</Callout>
        <Callout x={1010} y={680} at={48} align="right">Commandes à traiter</Callout>
        <Callout x={70} y={960} at={70}>Ventes des 14 derniers jours</Callout>
      </Sequence>
      <Sequence from={130} durationInFrames={80}>
        <Callout x={1010} y={1120} at={8} align="right">Suivi de chaque commande</Callout>
      </Sequence>
      <Sequence from={222} durationInFrames={dur - 222}>
        <Callout x={70} y={1120} at={8}>Bijoux, photos & stock</Callout>
      </Sequence>
    </>
  );
};

/* ---------- 10. Fin ---------- */
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: f - d, fps, config: { damping: 200 } });
  const line = interpolate(f, [10, 40], [0, 220], { extrapolateRight: 'clamp', easing: ease });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: C.ivory, padding: '0 90px' }}>
      <div style={{ fontFamily: F.serif, fontWeight: 500, fontSize: 84, letterSpacing: '0.24em', paddingLeft: '0.24em', textTransform: 'uppercase', opacity: s(0) }}>Bébé Saran</div>
      <div style={{ width: line, height: 1.5, background: C.goldGrad, margin: '30px 0 40px' }} />
      <div style={{ fontFamily: F.serif, fontSize: 50, lineHeight: 1.25, opacity: s(18), transform: `translateY(${(1 - s(18)) * 20}px)` }}>
        Une maison d’exception mérite<br /><Gold>une vitrine d’exception.</Gold>
      </div>
      <div style={{ marginTop: 70, fontFamily: F.sans, fontWeight: 600, fontSize: 19, letterSpacing: '0.32em', textTransform: 'uppercase', color: C.gold, opacity: s(45) }}>
        Démo réalisée pour la Maison Bébé Saran
      </div>
      {AUTHOR && <div style={{ marginTop: 22, fontFamily: F.sans, fontSize: 26, opacity: s(60) }}>{AUTHOR}{AUTHOR_CONTACT && <span style={{ color: 'rgba(246,244,240,.6)' }}> · {AUTHOR_CONTACT}</span>}</div>}
      <div style={{ position: 'absolute', bottom: 70, fontFamily: F.sans, fontSize: 17, color: 'rgba(246,244,240,.45)', opacity: s(70) }}>
        Produits, prix et textes présentés à titre de démonstration.
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Effets sonores (dosés légèrement) ---------- */
const SFX: { at: number; file: string; vol: number }[] = [
  { at: 0, file: 'riser', vol: 0.35 },
  { at: 52, file: 'impact', vol: 0.55 },
  ...[130, 340, 580, 820, 1000, 1240, 1420, 1600, 1900].map(at => ({ at, file: 'whoosh', vol: 0.28 })),
  { at: 165, file: 'shimmer', vol: 0.3 },
  { at: 850, file: 'shimmer', vol: 0.28 },
  ...[585 + 50, 585 + 85, 585 + 120].map(at => ({ at, file: 'click', vol: 0.22 })),
  ...[1605 + 28, 1605 + 48, 1605 + 70, 1605 + 138, 1605 + 230].map(at => ({ at, file: 'click', vol: 0.18 })),
  { at: 1922, file: 'chime', vol: 0.38 },
];

export const BebeSaranVideo: React.FC = () => {
  const views: Record<string, React.FC<{ dur: number }>> = {
    intro: Intro, hero: Hero, selection: Selection, product: Product, viewer: Viewer,
    saran: Saran, guide: Guide, mobile: Mobile, dashboard: Dashboard, outro: Outro,
  };
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Background />
      {SCENES.map(({ id, from, dur }) => {
        const V = views[id];
        return (
          <Sequence key={id} from={from} durationInFrames={dur} name={id}>
            <Scene duration={dur}><V dur={dur} /></Scene>
          </Sequence>
        );
      })}
      <Progress total={TOTAL} />

      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} name={`sfx-${s.file}`}><Audio src={staticFile(`sfx/${s.file}.wav`)} volume={s.vol} /></Sequence>
      ))}
      {VOICEOVER === 'single' && <Audio src={staticFile('voiceover/voiceover.mp3')} />}
      {VOICEOVER === 'scenes' && SCENES.map(({ id, from }, i) => (
        <Sequence key={id} from={from + 8} name={`vo-${id}`}><Audio src={staticFile(`voiceover/${String(i + 1).padStart(2, '0')}.mp3`)} /></Sequence>
      ))}
      {MUSIC && <Audio src={staticFile('music.mp3')} volume={MUSIC_VOLUME} />}
    </AbsoluteFill>
  );
};
