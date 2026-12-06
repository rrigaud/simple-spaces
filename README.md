# Simple Spaces

**Simple, discreet, yet immersive workspaces for Firefox’s native vertical tabs** — powered by dynamic theme tinting, 100% local.

> **Version française disponible ci-dessous ↓**

---

## English

### Overview

Modern Firefox comes with great native vertical tabs. **Simple Spaces** builds right on top of them instead of replacing your browser UI: a discreet workspace rail sits beside your tabs, switching contexts cleanly while applying smooth, dynamic color tints to your Firefox window so every workspace feels distinct and immersive.

### Screenshots

| Personal (`PERSONNEL`) | Work (`PROFESSIONNEL`) |
| :---: | :---: |
| ![Personal workspace with blue dynamic theme](store-assets/Simple%20Spaces%20-%20Screenshot%201.png) | ![Work workspace with red dynamic theme](store-assets/Simple%20Spaces%20-%20Screenshot%202.png) |

| Finance (`FINANCES`) | Shopping (`ACHATS`) |
| :---: | :---: |
| ![Finance workspace with emerald dynamic theme](store-assets/Simple%20Spaces%20-%20Screenshot%203.png) | ![Shopping workspace with yellow dynamic theme](store-assets/Simple%20Spaces%20-%20Screenshot%204.png) |

![Simple Spaces Preferences](store-assets/Simple%20Spaces%20-%20Screenshot%205%20-%20Preferences.png)

### Features

- **Per-window workspaces**: Switch cleanly between isolated sets of tabs (`tabs.hide()` / `tabs.show()`). Background tabs stay alive in memory, and each space remembers its last active tab.
- **Immersive dynamic theme tinting**: Adapts your Firefox toolbar and sidebar smoothly to the active space color with 3 levels: `No tint`, `Subtle tint`, or `Rich tint` (light & dark scheme aware).
- **Discreet, customizable sidebar**:
  - **Space label display**: `No label`, `Dynamic label` (accordion on active space), or `Label`.
  - **Tab counter display**: `No counter`, `Dynamic counter` (active space only), or `Counter`.
- **Per-space audio mute toggle**: When tabs inside any space (visible or hidden) play audio, a Lucide speaker button appears right beneath that space’s icon so you can mute or unmute the space in one click without leaving your current space.
- **Smooth pinned-tab cohabitation**: Firefox native pinned tabs stay global and accessible at the top across all spaces; unpinning a tab places it neatly into the active space.
- **Direct drag & drop reordering**: Reorder spaces by dragging them directly in the sidebar or inside Preferences (with `↑` / `↓` buttons as well).
- **Fast tab & link workflows**:
  - Right-click a tab to move it to another space (active tabs follow into the target space, automatically placed below existing tabs).
  - `Shift + click` a space in the rail to send the active tab there while staying in your current space.
  - Middle-click or right-click a space in the rail to open a new tab or close that space’s tabs.
  - Drag and drop links onto any space in the rail, or use the right-click link menu.
- **Optional Firefox Containers**: Bind any space to a Firefox Container (`cookieStoreId`) to separate logins and cookies (e.g. Personal vs Work accounts).
- **Favorite sites ("Always open here")**: Auto-route matching domains to a chosen space.
- **Keyboard shortcuts**: `Alt+1`–`Alt+5`, `Alt+Shift+← / →`, and `Alt+Shift+S` (customizable in `about:addons`).
- **JSON Backup**: Export and import your spaces, appearance settings, and domain rules.
- **12 languages**: English, French, Canadian French, German, Spanish, Italian, Portuguese, Brazilian Portuguese, Japanese, Simplified Chinese, Greek, and Hindi.

### Optional 44px Slim Rail (`userChrome.css`)

Firefox restricts extension sidebars to a minimum width and adds a header bar by default. To slim the rail down to a clean 44px strip next to native vertical tabs:

1. Open `about:config` and set `toolkit.legacyUserProfileCustomizations.stylesheets` to `true`.
2. Open `about:support` → **Profile Folder** → **Open Folder** *(on macOS, make sure you open **inside** your profile folder itself, e.g. `xxxxxxxx.default-release`, rather than the parent `Profiles/` directory)*.
3. Create a `chrome` folder inside that profile folder and paste the CSS snippet from **Simple Spaces → Preferences** into `userChrome.css`.
4. Restart Firefox.

*(Without `userChrome.css`, Simple Spaces automatically switches to a clean wider layout with a shortcut button to the setup instructions.)*

### Development & Packaging

Requires [Node.js (LTS)](https://nodejs.org/) and Firefox (`142.0+`).

- **macOS quick launcher**: double-click `Lancer Dev.command` to run an isolated dev profile (`.dev-profile/`) with automatic extension reload.
- **Lint & build `.zip`**:
  ```bash
  npm install
  npm run lint
  npm run build
  ```

### Privacy & License

- **Privacy**: 100% local, zero telemetry, zero network requests. See [PRIVACY.md](PRIVACY.md).
- **License**: GNU General Public License v3.0 ([LICENSE](LICENSE)).
- **Icons**: [Lucide](https://lucide.dev/) icons under the ISC License ([extension/LICENSE-LUCIDE](extension/LICENSE-LUCIDE)).

---

## Français

### Présentation

Firefox intègre désormais de très bons onglets verticaux natifs. **Simple Spaces** s’y appuie directement au lieu de réinventer le navigateur : une barre d’espaces discrète vient se glisser à côté de vos onglets pour séparer vos contextes, tout en appliquant une **teinte dynamique immersive** au thème de Firefox selon l’espace actif.

### Fonctionnalités

- **Espaces indépendants par fenêtre** : passe d’un espace à l’autre instantanément (`tabs.hide()` / `tabs.show()`). Les onglets en arrière-plan restent en mémoire et chaque espace retrouve son dernier onglet actif.
- **Teintes dynamiques immersives sur le thème Firefox** : 3 niveaux au choix (*Aucune teinte*, *Teinte discrète*, *Teinte prononcée*), adaptés aux thèmes clair et sombre.
- **Barre latérale discrète et réglable** :
  - **Label** : *Pas de label*, *Label dynamique* (accordéon sur l’espace actif) ou *Label*.
  - **Compteur d’onglets** : *Pas de compteur*, *Compteur dynamique* (sur l’espace actif) ou *Compteur*.
- **Contrôle du son par espace** : dès qu’un onglet d’un espace joue de l’audio, une icône haut-parleur Lucide apparaît juste sous l’icône de l’espace pour couper ou réactiver le son en un clic sans changer d’espace.
- **Cohabitation naturelle avec les onglets épinglés** : les onglets épinglés natifs de Firefox restent accessibles partout tout en haut ; désépingler un onglet le range proprement dans l’espace actif.
- **Réorganisation par glisser-déposer** : déplace tes espaces directement dans la barre latérale ou dans les Préférences (ou avec les flèches `↑` / `↓`).
- **Actions rapides sur les onglets et liens** :
  - Clic droit sur un onglet pour l’envoyer dans un autre espace (avec suivi automatique s’il est actif, placé sous les onglets déjà ouverts).
  - `Maj + clic` sur un espace pour y envoyer l’onglet actif sans quitter l’espace courant.
  - Clic molette ou clic droit sur un espace du rail (nouvel onglet ou fermeture des onglets de l’espace).
  - Glisser-déposer d’un lien sur un espace, ou menu clic droit sur n’importe quel lien web.
- **Conteneurs Firefox (optionnel)** : associe un Conteneur à un espace pour isoler tes cookies et comptes (Perso vs Pro).
- **Sites favoris (« Toujours ouvrir ici »)** : redirige automatiquement certains domaines vers l’espace choisi.
- **Raccourcis clavier** : `Alt+1` à `Alt+5`, `Alt+Shift+← / →`, et `Alt+Shift+S` (personnalisables dans `about:addons`).
- **Sauvegarde JSON** : export et import complet des espaces, réglages et règles de domaines.

### Barre fine de 44 px (`userChrome.css`, optionnel mais recommandé)

1. Ouvre `about:config` et passe `toolkit.legacyUserProfileCustomizations.stylesheets` à `true`.
2. Ouvre `about:support` → **Dossier de profil** → **Ouvrir le dossier** *(sur Mac, veille à bien entrer **à l’intérieur** du dossier du profil lui-même, et non à la racine de `Profiles/`)*.
3. Crée un dossier `chrome` dedans et colle le snippet CSS fourni dans les **Préférences de Simple Spaces** dans `userChrome.css`.
4. Redémarre Firefox.

### Développement & Packaging

Nécessite [Node.js (LTS)](https://nodejs.org/) et Firefox (`142.0+`) :
- Double-clique sur `Lancer Dev.command` (macOS) pour tester dans un profil isolé (`.dev-profile/`) avec rechargement automatique.
- `npm run lint && npm run build` vérifie et génère l’archive dans `dist/`.

### Confidentialité & Licence

- **Confidentialité** : 100 % local, aucune collecte ni requête réseau. Voir [PRIVACY.md](PRIVACY.md).
- **Licence** : GNU GPL v3 ([LICENSE](LICENSE)). Icônes [Lucide](https://lucide.dev/) sous licence ISC ([extension/LICENSE-LUCIDE](extension/LICENSE-LUCIDE)).
