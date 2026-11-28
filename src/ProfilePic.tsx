import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Character} from './components/Character';
import {Background, Grain} from './components/Background';
import {BRAND} from './brand';
import type {CharacterAction} from './types';

/** Photo de profil du compte (1080x1080, affichée en rond par TikTok) : le présentateur en buste. */
export type ProfileProps = {action: CharacterAction; bg: 'dark' | 'yellow'; jacket?: string};

export const ProfilePic: React.FC<ProfileProps> = ({action, bg, jacket}) => (
  <AbsoluteFill style={{background: bg === 'yellow' ? BRAND.colors.accentDefault : BRAND.colors.bg, overflow: 'hidden'}}>
    {bg === 'dark' ? <Background accent={BRAND.colors.accentDefault} /> : (
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle at 50% 42%, #FFF3A0 0%, #FFD60A 45%, #F5A800 100%)'}} />
    )}
    <Character cues={[{action, at: 0, duration: 5}]} words={[]} x={555} y={1600} scale={1.72} jacket={jacket} />
    {bg === 'dark' && <Grain />}
  </AbsoluteFill>
);
