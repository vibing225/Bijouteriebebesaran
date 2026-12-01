# Voix off — Présentation Bébé Saran (≈ 70 s)

Langue : français · Ton : chaleureux, posé, élégant (voix féminine conseillée).
Rythme : environ 2,5 mots par seconde. Chaque ligne tient dans la durée de sa scène.

## Option A — un fichier par scène (synchronisation parfaite, recommandé)

Générez chaque ligne séparément dans ElevenLabs, puis enregistrez-les sous
`public/voiceover/01.mp3` … `10.mp3` et mettez `VOICEOVER = 'scenes'` dans `src/config.ts`.

| Fichier | Scène | Durée max | Texte |
|---|---|---|---|
| 01.mp3 | Intro | 4 s | Bébé Saran. La haute joaillerie de Conakry… désormais en ligne. |
| 02.mp3 | Vitrine 3D | 6,5 s | Dès la première seconde, l’or et les diamants prennent vie, en 3D et en temps réel. |
| 03.mp3 | Collections | 7,5 s | Les collections mettent en valeur ses vraies pièces, avec leurs photos et leurs prix en francs guinéens. |
| 04.mp3 | Fiche produit | 7,5 s | Chaque bijou a sa fiche détaillée. On l’ajoute au panier… ou on commande directement sur WhatsApp. |
| 05.mp3 | Visionneuse 360° | 5,5 s | Et quand la photo manque, le bijou se découvre en 3D, sous tous les angles. |
| 06.mp3 | La fondatrice | 7,5 s | Au cœur de la marque : Saran Sidibé. Son parcours, ses valeurs, sa sélection. |
| 07.mp3 | Conseils & boutiques | 5,5 s | Un guide de l’or pour conseiller chaque cliente, et les deux boutiques à portée de clic. |
| 08.mp3 | Mobile | 5,5 s | Le tout, pensé d’abord pour le téléphone. |
| 09.mp3 | Tableau de bord | 9,5 s | Et en coulisses, un tableau de bord sur mesure : ventes du mois, commandes à traiter, stock à surveiller. Tout se gère en quelques secondes. |
| 10.mp3 | Fin | 6 s | Bébé Saran. Une maison d’exception mérite une vitrine d’exception. |

## Option B — un seul fichier

Collez ce texte d’un bloc dans ElevenLabs (les balises `<break>` créent les silences qui
calent la voix sur les scènes), enregistrez sous `public/voiceover/voiceover.mp3` et mettez
`VOICEOVER = 'single'`. Ajustez la durée des pauses si la voix est plus lente ou plus rapide.

```
Bébé Saran. La haute joaillerie de Conakry… désormais en ligne. <break time="1.0s" />
Dès la première seconde, l’or et les diamants prennent vie, en 3D et en temps réel. <break time="1.0s" />
Les collections mettent en valeur ses vraies pièces, avec leurs photos et leurs prix en francs guinéens. <break time="1.0s" />
Chaque bijou a sa fiche détaillée. On l’ajoute au panier… ou on commande directement sur WhatsApp. <break time="1.2s" />
Et quand la photo manque, le bijou se découvre en 3D, sous tous les angles. <break time="1.0s" />
Au cœur de la marque : Saran Sidibé. Son parcours, ses valeurs, sa sélection. <break time="1.5s" />
Un guide de l’or pour conseiller chaque cliente, et les deux boutiques à portée de clic. <break time="1.0s" />
Le tout, pensé d’abord pour le téléphone. <break time="2.0s" />
Et en coulisses, un tableau de bord sur mesure : ventes du mois, commandes à traiter, stock à surveiller. Tout se gère en quelques secondes. <break time="1.2s" />
Bébé Saran. Une maison d’exception mérite une vitrine d’exception.
```

## Réglages ElevenLabs conseillés

- Modèle : **Eleven Multilingual v2** (meilleur rendu du français).
- Stability ≈ 45–55 % · Similarity ≈ 75 % · Style ≈ 10–20 % · Speaker boost activé.
- Prononciation : si « Bébé Saran » ou « Sidibé » est mal prononcé, écrivez « Bébé Sa-rane » / « Si-di-bé » dans le texte.

## Puis

```
npm run render
```
La vidéo finale est créée dans `out/bebe-saran-presentation.mp4`.
