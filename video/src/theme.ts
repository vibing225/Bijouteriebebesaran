import { loadFont as loadBodoni } from '@remotion/google-fonts/BodoniModa';
import { loadFont as loadManrope } from '@remotion/google-fonts/Manrope';

const bodoni = loadBodoni('normal', { weights: ['400', '500'], subsets: ['latin', 'latin-ext'] });
loadBodoni('italic', { weights: ['400'], subsets: ['latin', 'latin-ext'] });
const manrope = loadManrope('normal', { weights: ['300', '400', '500', '600'], subsets: ['latin', 'latin-ext'] });

// Palette 60·30·10 du site : porcelaine / indigo royal / or
export const C = {
  ink: '#141a4d',
  ink2: '#10153f',
  ink3: '#232b6e',
  ivory: '#f6f4f0',
  gold: '#cfae6d',
  goldDeep: '#b48c45',
  goldGrad: 'linear-gradient(120deg, #f2deaa 0%, #c9a157 38%, #9a7633 62%, #e8cd8c 100%)',
};

export const F = {
  serif: bodoni.fontFamily,
  sans: manrope.fontFamily,
};
