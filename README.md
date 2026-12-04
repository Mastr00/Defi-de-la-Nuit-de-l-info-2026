# MÉMORIA — Musée des possibles

Vous revenez de 2046 avec des souvenirs qui s’effacent. Explorez six salles, retrouvez 17 archives entre faits documentés et futurs imaginés, et remplissez votre journal de mémoire au fil de vos découvertes.

Projet de la Nuit de l’Info 2026 qui intègre **Data Detective**, le défi de BGH Experts & Conseils consacré à la vérification des données.

![Accueil de MÉMORIA avec le premier souvenir à retrouver et l’accès à la visite 3D](docs/captures/accueil.webp)

Photo de l’accueil par David Monniaux. [Source](https://commons.wikimedia.org/wiki/File:Arts_et_Metiers_church_Foucault_pendulum_dsc03957.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

## Visiter le musée

Cette branche `solo` est publiée sur le compte Mastr00. Faites vos modifications sur cette branche et poussez vers `origin`. La branche `main` conserve la copie du dépôt d’équipe.

[Ouvrir MÉMORIA en ligne](https://mastr00.github.io/Defi-de-la-Nuit-de-l-info-2026/)

### Lancer la version locale

Depuis la racine du dépôt, avec Python 3.9 ou plus récent, lancer le serveur local puis ouvrir [MÉMORIA](http://127.0.0.1:8080/).

```sh
python data-detective/server.py
```

Le serveur utilise la bibliothèque standard de Python. Pour une visite hors ligne, ouvrir directement `memoria/index.html`. Data Detective utilise le serveur local.

GitHub Pages reconstruit le site personnel à chaque envoi sur `solo`. Pour produire un export statique autonome, lancer `python data-detective/build_pages.py museum ../memoria-pages` avec un dossier de sortie vide.

## Explorer la visite 3D

Depuis l’accueil, cliquer sur **Entrer dans le musée 3D**. Le plan donne accès aux six salles. Utiliser **ZQSD** ou **WASD** pour marcher, les flèches pour tourner et **E** pour ouvrir une archive à proximité. Sur écran tactile, les commandes s’affichent à l’écran.

Chaque salle a sa sculpture holographique animée, ses projecteurs et ses photos documentaires. Le réglage **Réduire les animations** fige les sculptures.

L’action **Arcade** du menu et le plan de la visite donnent accès à la borne au fond de la galerie. Devant la borne, **E** ou **Jouer** ouvre la campagne de Tux en trois niveaux. Le musée suspend ses commandes pendant la partie. **Quitter le jeu** permet de reprendre la visite devant la borne.

Lorsque les trois niveaux sont terminés et les 17 pages du journal débloquées, choisissez **Ouvrir le passage** devant la borne. Elle coulisse sur son rail et dégage l’escalier du bunker nucléaire.

### Le bunker d’Abri Atome
La clé ambre des archives et la clé cyan du dortoir ouvrent le monte-charge du quai de fret. Vous pouvez les récupérer dans les deux ordres. Si Linus vous rattrape, vous reprenez au pied de l’escalier avec vos clés. À l’étage −2, approchez du pupitre de la chambre de lancement et déclenchez le bonus **Nuke !** pour vaincre Linus.exe. La cabine vous ramène ensuite dans la galerie. Le journal et les victoires de Pingu sont conservés après rechargement. Les clés sont propres à la partie en cours.

![Escalier éclairé par des tubes fluorescents derrière la borne du musée](docs/captures/escalier-service.webp)

![Le pupitre de la chambre de lancement devant le boss Linus.exe au deuxième sous-sol](docs/captures/chambre-lancement.webp)

![Salle La planète avec un hologramme rotatif, trois projecteurs et deux archives illustrées](docs/captures/visite-3d.webp)

Photos des archives par Abby Hall (U.S. EPA) et NOAA/NDBC, dans le domaine public. [Noue à Seattle](https://19january2017snapshot.epa.gov/G3/green-street-practices_.html) · [Bouée océanographique](https://commons.wikimedia.org/wiki/File:NOAA-NDBC-discus-buoy.jpg)

## Journal de mémoire

Ouvrir une archive dans la chronologie, pendant la visite guidée ou en 3D débloque sa page. Le journal conserve les découvertes dans l’ordre où vous les avez faites. Le sommaire et les flèches permettent de feuilleter les pages débloquées et de relire les archives.

Dans la rotonde, examinez le portrait, le bouton de l’imprimerie et la main courante. Les tickets se glissent dans la pochette du journal. La victoire sur Linus.exe ajoute un feuillet de Tux après la dernière archive.

![Le journal ouvert sur l’archive des premières images de Webb](docs/captures/journal.webp)

## Data Detective

Depuis **Archives**, **Vérifier le compteur** transmet les lignes filtrées à Data Detective intégré au musée. Sur Pages, le calcul et le journal des décisions restent dans le navigateur. Le serveur Python local conserve un journal SQLite signé. Le parcours du jury et la version autonome sont documentés dans le [dépôt Data Detective](https://github.com/Mastr00/Data-Detective-from-BGH-Experts-Conseils).

## Tests

Depuis la racine du dépôt, avec Node.js 18+ et Python.

```sh
node --test memoria/tests/core.test.js memoria/tests/basement.test.js
node --test data-detective/tests/engine.test.js
cd data-detective
python -m unittest discover -s tests
```

Le [guide du musée](memoria/README.md) détaille les modes de rendu, les commandes et les points d’entrée du code. Le [registre des crédits](memoria/assets/photo-credits.js) indique la source, l’auteur et la licence de chaque photo.

## Maintenance

- Modifier une salle, une archive ou une question dans [le catalogue](memoria/js/data.js).
- Modifier la forme des salles, les socles et l’emplacement de la borne dans [l’architecture 3D](memoria/js/architecture.js).
- Modifier les collisions, les points de vue et la sélection des archives dans [la navigation 3D](memoria/js/museum-navigation.js).
- Modifier la fenêtre de jeu et le retour à la visite dans [la borne d’arcade](memoria/js/arcade.js). Le jeu [Tux · Relais polaire](https://github.com/Mastr00/Video-game-for-Kernel-Panic-Systems) est maintenu dans son propre dépôt.

Faites les changements du module sur la branche `solo` du [dépôt Data Detective](https://github.com/Mastr00/Data-Detective-from-BGH-Experts-Conseils), puis synchronisez la copie embarquée depuis le dossier du musée. Remplacez le chemin si votre clone a un autre nom.

```sh
python scripts/sync-detective.py ../Data-Detective-from-BGH-Experts-Conseils
python scripts/sync-detective.py ../Data-Detective-from-BGH-Experts-Conseils --check
```
