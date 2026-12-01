// Réglages de la vidéo — modifiez ici puis relancez `npm run render`.

export const FPS = 30;
export const WIDTH = 1080;   // format 4:5, idéal pour le fil LinkedIn
export const HEIGHT = 1350;

// Voix off ElevenLabs :
//  'none'   : pas de voix off
//  'single' : un seul fichier  -> public/voiceover/voiceover.mp3
//  'scenes' : un fichier par scène -> public/voiceover/01.mp3 … 10.mp3 (synchronisation parfaite)
export const VOICEOVER: 'none' | 'single' | 'scenes' = 'none';

// Musique de fond facultative -> public/music.mp3
export const MUSIC = false;
export const MUSIC_VOLUME = 0.18;

// Carte de fin : votre nom / contact (laisser vide pour ne rien afficher)
export const AUTHOR = '';
export const AUTHOR_CONTACT = '';
