# DataPathology LIMS

Prototype web d'un système de gestion de laboratoire (LIMS/SIL) dédié à la
pathologie numérique. L'application rassemble des écrans de gestion des
dossiers et des demandes, un suivi de cas, un visualiseur de lames WSI et
des outils de démonstration autour du contrôle qualité et des rapports.

> **Statut : prototype de démonstration.** Certaines données et fonctions
> sont simulées ou conservées uniquement en mémoire. N'utilisez pas cette
> application avec des données réelles de patients et ne vous fiez pas aux
> résultats d'analyse pour une décision clinique.

## Fonctionnalités présentées

- **Tableau de bord** : indicateurs, raccourcis et activités de démonstration.
- **Patients** : création, recherche, liste et consultation des dossiers.
- **Demandes** : informations patient, examen, prescripteur, urgence,
  réception et statut.
- **Cas** : informations cliniques et prélèvements, ticket de cas et export
  PDF de démonstration.
- **Viewer WSI** : liste de lames et visualisation d'images numériques avec
  le composant OpenSeadragon et le service OpenSlide.
- **Contrôle qualité** : analyse technique de démonstration d'images
  (luminosité, contraste, netteté et bruit).
- **Personnel et partenaires** : écrans de gestion des acteurs du laboratoire.
- **Traçabilité et profil** : interfaces de démonstration pour les journaux
  et les informations du compte.

Le prototype inclut également un écran de démonstration BRCA/HRD. Les
résultats de ce module ne sont pas des résultats diagnostiques validés.

## Technologies

- Next.js 16 et React 19
- JavaScript / JSX, Tailwind CSS
- OpenSeadragon pour la visualisation des images
- Python 3, OpenSlide et Pillow pour les traitements d'images WSI
- Génération de documents PDF

## Prérequis

- Windows 10/11 ou environnement compatible
- Node.js 20.9 ou version ultérieure et npm
- Python 3 pour le service OpenSlide
- Git, si le projet est récupéré depuis un dépôt

La consultation des pages de démonstration ne nécessite pas Python. Python
et les dépendances OpenSlide sont requis pour essayer le traitement des
lames WSI.

## Installation et démarrage

Ouvrez PowerShell à la racine du workspace, puis placez-vous dans le projet :

```powershell
cd .\lims-app
npm install
npm run dev
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000). La racine
redirige vers la page d'accueil de démonstration. La page de connexion est
accessible à [http://localhost:3000/login](http://localhost:3000/login).

### Connexion de démonstration

L'écran de connexion du prototype utilise actuellement un identifiant et un
mot de passe de démonstration codés dans le client :

```text
Email : admin@lab.com
Mot de passe : 1234
```

Ces identifiants sont exclusivement destinés à la démonstration locale.
L'authentification actuelle n'est pas adaptée à un déploiement en production.

## Service OpenSlide (optionnel)

Pour tester le traitement des lames, créez un environnement Python et
installez les dépendances depuis le dossier `lims-app` :

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r .\python\requirements.txt
```

Dans un terminal PowerShell séparé, activez le même environnement puis
démarrez le service :

```powershell
cd .\lims-app
.\.venv\Scripts\Activate.ps1
python .\python\openslide_service.py
```

Le service écoute par défaut sur `127.0.0.1:8765`. Gardez ce terminal ouvert
pendant les essais WSI. L'application expose un contrôle d'état à
`/api/openslide/health`.

Le script npm `npm run openslide:service` est également disponible ; il
utilise le lanceur Python Windows `py -3`. Si vous choisissez cette commande,
assurez-vous que les dépendances sont installées pour l'interpréteur Python
utilisé par ce lanceur.

## Commandes utiles

Depuis le dossier `lims-app` :

| Commande | Description |
| --- | --- |
| `npm run dev` | Démarre le serveur de développement |
| `npm run lint` | Exécute ESLint sur le projet |
| `npm run build` | Crée la version de production |
| `npm start` | Lance le serveur de production après le build |
| `npm run openslide:service` | Démarre le service Python OpenSlide via `py -3` |

Pour tester le mode production localement :

```powershell
npm run build
npm start
```

## Données et stockage local

Le code crée le dossier `.runtime-data` à la racine de l'application pour
stocker les fichiers runtime (notamment les téléversements, tuiles et
rapports). Ce stockage local ne remplace ni une base de données de
production, ni une stratégie de sauvegarde. Ne déposez pas de données
médicales réelles dans ce prototype.

## Structure du projet

```text
app/
  api/                 Routes API et services associés
  dashboard/           Tableau de bord et modules métier
  landingPage/         Page d'accueil de démonstration
  login/               Écran de connexion de démonstration
python/
  openslide_service.py Service Python de traitement OpenSlide
  requirements.txt     Dépendances Python du service
public/                Images, ressources et pages historiques
```

## Limites et sécurité

- Les listes et formulaires de plusieurs modules reposent sur des données
  d'exemple ou un état local non persistant.
- La connexion n'est pas une authentification serveur sécurisée et les
  permissions ne doivent pas être considérées comme une protection en
  production.
- Les résultats BRCA/HRD et les scores automatiques sont expérimentaux ou
  simulés et ne doivent pas guider un diagnostic ou un traitement.
- La conformité aux normes et aux réglementations doit faire l'objet d'une
  évaluation distincte ; les mentions présentes dans l'interface ne
  constituent pas une certification.

Avant tout déploiement, il faut notamment mettre en place une authentification
et des autorisations serveur, une persistance sécurisée, une politique de
sauvegarde, un audit fiable et une validation métier, sécuritaire et
réglementaire.

## Documentation Next.js

Pour les conventions et fonctionnalités du framework, consultez la
[documentation Next.js](https://nextjs.org/docs).
