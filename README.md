# Simple Spaces

**Arc-style workspaces for Firefox’s native vertical tabs** — lightweight, fast, and 100% local.

> **Version française disponible ci-dessous ↓**

---

## English

### Why Simple Spaces?

Modern Firefox includes native vertical tabs, and **Simple Spaces** brings clean workspace organization right alongside them without replacing your browser's tab bar:

- **Per-window workspaces**: Switch instantly between isolated sets of tabs (`tabs.hide()` / `tabs.show()`) while keeping background tabs alive in memory.
- **Per-space audio toggle**: When tabs in a space play sound, a Lucide speaker button appears right under that space's icon so you can mute or unmute the entire space in one click.
- **Arc-inspired dynamic theme**: Optional smooth gradient window tinting (`None`, `Subtle`, `Rich`) matching the active space color.
- **Customizable 44px slim rail**: Choose between `No label`, `Dynamic label` (accordion), or `Label`, plus `No counter`, `Dynamic counter`, or `Counter`.
- **Optional Firefox Containers**: Bind any space to a Firefox Container to isolate cookies and logins (e.g. Personal vs Work accounts).
- **Auto-routing rules ("Always open here")**: Assign domains to a space from the Preferences or right-click tab menu.
- **Quick tab actions**:
  - Right-click a tab to move it to another space (automatically following the active tab and placing it below existing tabs in that space).
  - `Shift + click` a space in the rail to move the active tab there without leaving your current space.
  - Middle-click or right-click a space in the rail to open a new tab in it or close all its tabs.
  - Drag and drop links onto any space in the rail.
- **Keyboard shortcuts**: `Alt+1`–`Alt+5`, `Alt+Shift+← / →`, and `Alt+Shift+S` (customizable in `about:addons`).
- **JSON Backup**: Export and import your spaces, settings, and domain rules from the Preferences page.
- **12 languages**: English, French, Canadian French, German, Spanish, Italian, Portuguese, Brazilian Portuguese, Japanese, Simplified Chinese, Greek, and Hindi.

### Optional 44px Slim Sidebar Setup (`userChrome.css`)

Firefox restricts extension sidebars to a minimum width and shows a panel header by default. To turn the sidebar into a sleek 44px rail next to Firefox’s native vertical tabs:

1. Open `about:config` and set `toolkit.legacyUserProfileCustomizations.stylesheets` to `true`.
2. Open `about:support` → **Profile Folder** → **Open Folder**.
3. Create a `chrome` folder (if missing) and paste the snippet provided in **Simple Spaces → Preferences** into `userChrome.css`.
4. Restart Firefox.

*(Without `userChrome.css`, Simple Spaces automatically adapts into a clean wider sidebar layout with a shortcut banner to the setup guide.)*

### Development & Packaging

Requires [Node.js (LTS)](https://nodejs.org/) and Firefox.

- **macOS quick launcher**: double-click `Lancer Dev.command` to launch an isolated Firefox profile (`.dev-profile/`) with live extension reload.
- **Lint & build `.zip`**:
  ```bash
  npm install
  npm run lint
  npm run build
  ```
  The packaged archive is generated in `dist/`.

### Privacy & License

- **Privacy**: 100% local. See [PRIVACY.md](PRIVACY.md).
- **License**: GNU General Public License v3.0 ([LICENSE](LICENSE)).
- **Icons**: Built with [Lucide](https://lucide.dev/) icons under the ISC License ([extension/LICENSE-LUCIDE](extension/LICENSE-LUCIDE)).

---

## Français

### Présentation

**Simple Spaces** ajoute des espaces de travail simples et légers aux onglets verticaux natifs de Firefox, sans réinventer ni alourdir la barre d’onglets :

- **Espaces indépendants par fenêtre** : passe d’un espace à l’autre instantanément tout en gardant les onglets des autres espaces ouverts en mémoire.
- **Contrôle du son par espace** : lorsqu’un onglet d’un espace joue de l’audio, un bouton haut-parleur apparaît sous l’icône de l’espace pour couper ou réactiver le son en un clic.
- **Teinte dynamique de fenêtre** : réglable sur *Aucune teinte*, *Teinte discrète* ou *Teinte prononcée*.
- **Barre fine personnalisable (44 px)** : choix d’affichage du label (*Pas de label*, *Label dynamique*, *Label*) et du compteur d’onglets (*Pas de compteur*, *Compteur dynamique*, *Compteur*).
- **Conteneurs Firefox (optionnel)** : isole tes cookies et comptes (ex. Perso vs Pro).
- **Sites favoris (« Toujours ouvrir ici »)** : associe des domaines à un espace depuis les Préférences ou le clic droit sur un onglet.
- **Actions rapides** :
  - Clic droit sur un onglet pour le déplacer dans un autre espace (avec suivi automatique s’il s’agit de l’onglet actif, placé sous les onglets déjà présents).
  - `Maj + clic` sur un espace pour y envoyer l’onglet actif sans changer d’espace.
  - Clic molette ou clic droit sur un espace du rail pour ouvrir un nouvel onglet ou fermer ses onglets.
  - Glisser-déposer d’un lien directement sur un espace.
- **Raccourcis clavier** : `Alt+1` à `Alt+5`, `Alt+Shift+← / →`, et `Alt+Shift+S` (personnalisables dans `about:addons`).
- **Sauvegarde JSON** : export / import des espaces et règles de domaines dans les Préférences.

### Barre fine de 44 px (`userChrome.css`, recommandé)

1. Ouvre `about:config` et passe `toolkit.legacyUserProfileCustomizations.stylesheets` à `true`.
2. Ouvre `about:support` → **Dossier de profil** → **Ouvrir le dossier**.
3. Crée un dossier `chrome` et colle le snippet CSS fourni dans les **Préférences de Simple Spaces** dans `userChrome.css`.
4. Redémarre Firefox.

### Développement & Packaging

Nécessite [Node.js (LTS)](https://nodejs.org/) et Firefox :
- Double-clique sur `Lancer Dev.command` (macOS) pour tester dans un profil isolé (`.dev-profile/`) avec rechargement automatique.
- `npm run lint && npm run build` vérifie et génère l’archive dans `dist/`.

### Confidentialité & Licence

- **Confidentialité** : 100 % local, aucune collecte ni télémétrie. Voir [PRIVACY.md](PRIVACY.md).
- **Licence** : GNU GPL v3 ([LICENSE](LICENSE)). Icônes [Lucide](https://lucide.dev/) sous licence ISC ([extension/LICENSE-LUCIDE](extension/LICENSE-LUCIDE)).
