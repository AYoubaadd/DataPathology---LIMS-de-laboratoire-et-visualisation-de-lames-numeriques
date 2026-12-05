# LIMS WSI Viewer — Module IA EGFR
## Résumé des fonctionnalités du prototype HTML

---

## Interface générale

- **Layout 3 colonnes** : sidebar navigation (200px) + viewer WSI (zone centrale) + panneau IA (280px), avec topbar fixe
- **Thème sombre** DataPathology (palette violet/magenta)
- **Mini-carte patient** en sidebar : nom, ID, statut "En cours"
- **Navigation** entre les sections LIMS : Dashboard, Patients, Cas, Viewer WSI, Logs
- **Info cas actif** en bas de sidebar : référence WSI, type histologique (NSCLC · Biopsie poumon)

---

## Viewer WSI

- **Barre d'outils contextuelle** avec groupes de contrôles séparés
- **Zoom** : 4 niveaux disponibles (5×, 10×, 20×, 40×) via boutons +/-
- **Sélecteur de couche** : 3 modes — Original / Heatmap / Superposé
- **Bouton Ajuster la vue** (fit view)
- **Lame H&E fictive** dessinée en SVG : clusters tumoraux, noyaux cellulaires, lumens glandulaires, vaisseaux sanguins, stroma
- **Barre d'information** en bas : coordonnées curseur en temps réel, résolution (0.25 µm/px), nombre de patches valides, modèle de scanner
- **Échelle de taille** (100 µm) positionnée en bas à droite du canvas
- **Légende colorimétrique** Jet (Faible → Élevé) affichée lors de l'activation de la heatmap

---

## Heatmap d'attention ABMIL

- **Overlay SVG** superposé à la lame, représentant les poids d'attention par zone tissulaire
- **Colormap Jet** : bleu (faible attention) → rouge (forte attention), alignée spatialement sur les clusters tumoraux
- **Flou gaussien** appliqué pour simuler l'interpolation entre patches
- **Mode de fusion** `mix-blend-mode: hard-light` pour intégration visuelle naturelle avec la lame
- **Toggle on/off** en un clic dans le panneau de contrôle
- **Slider d'opacité** (0–100%) pour ajuster l'intensité de l'overlay
- **Slider de seuil d'attention** (0.00–1.00) pour filtrer les patches affichés
- **Synchronisation** avec le sélecteur de couche (Original / Heatmap / Superposé)

---

## Pipeline d'inférence simulé

- **Bouton "Lancer la détection"** avec dégradé violet→magenta
- **8 étapes animées** avec barre de progression et label d'étape :
  1. Chargement de la WSI
  2. Segmentation tissulaire
  3. Extraction des patches (9 847)
  4. Encodage CTransPath
  5. Inférence ABMIL
  6. Génération de la heatmap
  7. Enregistrement LIS
  8. Analyse terminée
- **Verrou anti-double-clic** pendant l'exécution
- **Activation automatique** de la heatmap et affichage des résultats à la fin du pipeline

---

## Panneau Résultats IA

- **Badge statut** : POSITIF (rouge) ou NÉGATIF (vert teal)
- **Gauge circulaire SVG** affichant le score de probabilité EGFR+ (0.87)
- **Intervalle de confiance 95%** : 0.79 – 0.93
- **Grille de 4 métriques** :
  - Patches analysés : 9 847
  - Patches haute attention : 412
  - AUC validation : 0.94
  - Temps d'inférence : 42 s
- **Info patch sélectionné** : coordonnées, poids d'attention (0.924), résolution (224×224px), dimensionnalité feature (768)
- **Timestamp** de la dernière analyse
- **Bouton export** rapport PDF (avec feedback visuel à la confirmation)

---

## Historique des analyses

- Liste des inférences précédentes sur la même lame
- Affichage : nom du modèle, date, score de prédiction
- 2 entrées fictives : 10/04/2026 (score 0.85) et 03/04/2026 (score 0.82)

---

## Stack technique

| Composant | Technologie |
|-----------|-------------|
| Structure | HTML5 |
| Style | CSS3 (Grid, Flexbox, Custom Properties) |
| Interactions | Vanilla JavaScript ES6+ |
| Visualisations | SVG inline (WSI, heatmap, gauge, icônes) |
| Polices | DM Sans + DM Mono (Google Fonts) |
| Dépendances externes | Aucune (hors Google Fonts) |
| Taille du fichier | ≈ 28 Ko |

---

*Prototype v1.0 — DataPathology / Université Mohammed V de Rabat — Avril 2026*
