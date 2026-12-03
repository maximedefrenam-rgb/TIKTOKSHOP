/**
 * DÉMO INTERNE du kit de marque (à ne jamais publier) : même vidéo que riz-9000b, habillée pour une autre marque
 * (police éditoriale, couleur rose poudré, sans mascotte, bouton contour, fond en dégradé). Aucune scène modifiée.
 * version: 1
 */
import {riz9000b} from '../variantes/riz9000b';
import type {VideoConfig} from '../../src/types';

export const config: VideoConfig = {
  ...riz9000b,
  id: 'demo-kit',
  brandKit: {
    colors: {primary: '#E8A0B4', secondary: '#F6E3EA', background: '#1A1216'},
    fonts: {display: 'playfair', body: 'montserrat'},
    background: {style: 'gradient'},
    mascot: false,
    cta: {style: 'outline', label: 'DÉCOUVRIR', icon: false, color: '#E8A0B4'},
    backdrops: ['disc', 'split', 'bigword'],
  },
};
