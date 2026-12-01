# Tazzdel Outdoor Card

La vue « Installation solaire extérieure » animée de **tazzdel**, en carte Lovelace pour Home Assistant : panneaux, batteries, voiture, météo, prévisions Solcast.

Création : **tazzdel** · intégration en carte : **Biwaire**. Projet communautaire non officiel.

![Vue de jour](https://raw.githubusercontent.com/Biwaire/tazzdel-outdoor-card/main/images/jour.jpg)

![Vue de nuit](https://raw.githubusercontent.com/Biwaire/tazzdel-outdoor-card/main/images/nuit.jpg)

![Carte Zendure (menu ☰)](https://raw.githubusercontent.com/Biwaire/tazzdel-outdoor-card/main/images/zendure.jpg)

### En situation réelle (photos Zendure)

Captures d'une installation réelle : nuit avec brouillard, mode tableau de bord et vue robots Zendure.

![Nuit et brouillard](https://raw.githubusercontent.com/Biwaire/tazzdel-outdoor-card/main/images/reel-nuit.jpg)

![Mode tableau de bord](https://raw.githubusercontent.com/Biwaire/tazzdel-outdoor-card/main/images/reel-tableau.jpg)

![Vue robots Zendure](https://raw.githubusercontent.com/Biwaire/tazzdel-outdoor-card/main/images/reel-zendure.jpg)

## Installation

### Avec HACS (dépôt personnalisé)
1. HACS → ⋮ → **Dépôts personnalisés** → collez l'URL de ce dépôt, catégorie **Tableau de bord** (Lovelace).
2. Installez **Tazzdel Outdoor Card**, puis rechargez le navigateur.

### À la main
1. Copiez `dist/tazzdel-outdoor-card.js` dans `config/www/`.
2. Paramètres → Tableaux de bord → ⋮ → **Ressources** → ajoutez `/local/tazzdel-outdoor-card.js` (type *Module JavaScript*).
3. Rechargez le navigateur.

## Utilisation

Ajoutez la carte **Installation solaire extérieure (tazzdel)** depuis le sélecteur de cartes. Tout est détecté automatiquement (solaire, réseau, batteries Zendure ou Izypower, météo, Solcast) ; l'éditeur visuel sert à corriger ou personnaliser.

```yaml
type: custom:tazzdel-outdoor-card
```

## Réglages (tous disponibles dans l'éditeur visuel)

| Clé | Rubrique de l'éditeur | Description | Défaut |
|---|---|---|---|
| `photos` | Photos | `izypower` ou `zendure` = photos d'origine (marque peinte, logo Mercedes) · `neutre` = photos sans marque | `izypower` |
| `brand` | Marque et logos | Mode `neutre` : marque écrite sur la photo (vide = aucune) | — |
| `brand_sub` | Marque et logos | Mode `neutre` : sous-titre (vide = aucun) | — |
| `brand_logo` | Marque et logos | Image de logo à la place du texte (ex. `/local/logo.png`) | — |
| `brand_color` | Marque et logos | Couleur de la marque (`[r, g, b]` ou `"#ff9a3d"`) | blanc |
| `brand_sub_color` | Marque et logos | Couleur du sous-titre | `#3df0c4` |
| `entities.pv` / `grid` / `home` / `ev` | Capteurs | Puissances en W ou kW | auto |
| `entities.ev_soc` / `ev_lock` / `house_temp` | Capteurs | Voiture et température intérieure | auto |
| `weather` | Météo | Entité `weather.*` | auto |
| `solcast.today` / `tomorrow` | Prévisions Solcast | Capteurs kWh | auto |
| `batteries` | Batteries | Jusqu'à 4 : `name`, `level`, `power` ou `power_in`/`power_out`, `temperature`, `min`, `max`, `invert` | auto |
| `has_car` | Affichage et options | Afficher la voiture électrique | `true` |
| `fullscreen_button` | Affichage et options | Bouton plein écran en bas à droite | `true` |
| `invert_grid` / `invert_bat` | Affichage et options | Inverser le sens réseau / batteries | `false` |

Exemple complet :

```yaml
type: custom:tazzdel-outdoor-card
photos: neutre
brand: EcoFlow
brand_sub: ""
brand_color: [255, 154, 61]
fullscreen_button: false
entities:
  pv: sensor.production_solaire
  grid: sensor.linky_puissance
batteries:
  - name: Garage
    level: sensor.batterie_garage_soc
    power: sensor.batterie_garage_puissance
```

## Crédits

> ℹ️ Projet communautaire **non officiel**, gratuit et **à but non lucratif**. Aucune affiliation avec Zendure, Izypower (Isypower), Mercedes-Benz ni Home Assistant : les marques et logos visibles sur les photos appartiennent à leurs propriétaires respectifs et ne sont montrés qu'à titre d'illustration.

- 🎨 Vue, animations et idées : **[tazzdel](https://github.com/tazzdel)**, tout le mérite lui revient !
- 🔧 Transformation en carte Home Assistant : **Biwaire**, avec l'accord de tazzdel.
- Licence MIT, au nom des deux auteurs. Aucune garantie : la carte est fournie telle quelle, chacun l'utilise sous sa propre responsabilité (notamment les commandes envoyées aux batteries et le calibrage).
- Aucune vente, aucune publicité, aucun don demandé.

## Développement

`dist/tazzdel-outdoor-card.js` est le fichier à publier (une seule carte, sans dépendance).
`src/tazzdel-outdoor-card.js` contient la carte et son éditeur, `src/brand.js` le texte de marque du mode `neutre`, `src/photos/<marque>/` les photos d'origine de chaque marque (`bg.jpg` jour, `bgn.jpg` nuit, `bgn2.jpg` crépuscule, `zen.jpg` vue robots). Pour ajouter une marque : un nouveau dossier de photos et une ligne dans `PHOTO_SETS`. `tools/build.mjs` assemble le tout avec la vue de tazzdel (`src/tazzdel/view.js` et `view.css`) : `npm run build`.

Pour publier une version : changez `version` dans `package.json`, reconstruisez, puis créez une *release* GitHub avec un tag `v1.3.0` (HACS s'en sert pour les mises à jour).
