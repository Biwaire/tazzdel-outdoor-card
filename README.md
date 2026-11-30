# Tazzdel Outdoor Card

La vue **« Installation solaire extérieur »** de tazzdel, en carte Home Assistant : panneaux solaires, batteries Zendure, voiture électrique, maison, pylône et météo, le tout animé avec vos vrais capteurs.

![Vue de jour](images/jour.jpg)

![Vue de nuit](images/nuit.jpg)

## Ce qu'elle affiche

- **Les flux en direct** : solaire, maison, batteries, réseau et voiture, avec les vraies valeurs de vos capteurs.
- **La météo réelle et l'heure du jour** : soleil, nuages, pluie, orage, neige (avec bonhomme de neige), brouillard, nuit étoilée.
- **Les batteries**, avec leur niveau et leur puissance ; les blocs sortent du sol quand ils travaillent.
- **Les prévisions Solcast** d'aujourd'hui et de demain, la température de la maison, la batterie et le verrouillage de la voiture.
- **Le bouton ☰ Menu** donne accès à tout le reste :
  - **🤖 Carte Zendure** : une vue simple avec des robots animés.

    ![Carte Zendure](images/zendure.jpg)
  - **🔧 Calibrage intelligent des batteries** : charge une batterie à 100 % de temps en temps, les jours de beau soleil (désactivé par défaut ; mode « Test » pour voir sans rien envoyer).
  - **📹 Caméras de surveillance**, **💡 Interrupteurs** (prises et lumières, deux appuis pour allumer ou éteindre), **🔑 Verrou de la voiture**.
  - **Robots de recharge** (à chenilles, humanoïde, soucoupe), **manche à air**, **son des alertes**.
  - Heure et météo forcées, **⏪ replay de la journée**, fêtes (Noël, Halloween, 14 juillet), **mode éco**, drone, arc-en-ciel, oiseaux, foudre…
- **Plein écran** avec le bouton ⛶.

## Installation

### Avec HACS

1. HACS › menu ⋮ › **Dépôts personnalisés** › ajoutez l'adresse de ce dépôt, catégorie **Tableau de bord**.
2. Installez **Tazzdel Outdoor Card**, puis rechargez la page (Ctrl + F5).

### À la main

1. Copiez `dist/tazzdel-outdoor-card.js` dans `/config/www/`.
2. Paramètres › Tableaux de bord › ⋮ › **Ressources** › ajoutez `/local/tazzdel-outdoor-card.js` (type **Module JavaScript**).

## Configuration

Ajoutez une carte **« Installation solaire extérieure (tazzdel) »** : tout est détecté automatiquement (solaire, réseau, batteries Zendure ou Izypower, météo, Solcast). L'éditeur visuel sert seulement à corriger si besoin.

```yaml
type: custom:tazzdel-outdoor-card
entities:                     # facultatif
  pv: sensor.solaire_puissance
  grid: sensor.linky_puissance       # positif = import
  home: sensor.maison_puissance
  ev: sensor.borne_puissance
  ev_soc: sensor.voiture_batterie
  ev_lock: lock.voiture
  house_temp: sensor.temperature_salon
weather: weather.maison
solcast:
  today: sensor.solcast_pv_forecast_forecast_today
  tomorrow: sensor.solcast_pv_forecast_forecast_tomorrow
batteries:                    # 4 maximum
  - name: SF2400
    level: sensor.sf2400_electric_level
    power_in: sensor.sf2400_pack_input_power
    power_out: sensor.sf2400_output_pack_power
    max: number.sf2400_soc_set        # utilisé par le calibrage
has_car: true
invert_grid: false
invert_bat: false
```

### Marque et logos

Rubrique **Marque et logos** de l'éditeur : les logos peints dans les photos (conteneurs, enseigne, réservoir, panneau de la vue Zendure) sont effacés et réécrits avec **votre marque** :

```yaml
brand: IZYPOWER          # texte des logos (vide = aucun logo)
brand_sub: Titan         # sous-titre (vide = aucun)
brand_logo: /local/logo.png   # ou une image à la place du texte
```

Par défaut : ZENDURE / SuperCharged, comme l'original. Les noms « Carte Zendure » du menu suivent la marque choisie.

Les réglages faits dans la carte (style, heure forcée, robots, calibrage…) sont gardés sur chaque appareil.

## Crédits

- Vue, animations et idées : **tazzdel**.
- Intégration en carte Home Assistant : **Biwaire**.
- Projet communautaire non officiel, sans lien avec Zendure ni Izypower.

Pour mettre la vue à jour depuis une nouvelle version du tableau de bord de tazzdel :

```bash
node tools/extract.mjs energy-dashboard-v3_x.html
python3 tools/debrand.py      # efface les logos des photos
node tools/build.mjs
```
