# Mozilla Add-ons (AMO) — Listing Copy for Simple Spaces

> Ready-to-paste texts for `addons.mozilla.org` when publishing publicly (*Listed*).

---

## Metadata & URLs

- **Add-on ID**: `simple-spaces@rrigaud.github.io`
- **Target Version**: `1.0.0` (bump from `0.9.0` right before public upload)
- **Supported Platform**: Firefox (Desktop) — `strict_min_version: 142.0`
- **Categories (suggested)**: `Tabs`, `Appearance`
- **Homepage URL**: `https://github.com/rrigaud/simple-spaces`
- **Support URL / Issues**: `https://github.com/rrigaud/simple-spaces/issues`
- **Privacy Policy URL**: `https://github.com/rrigaud/simple-spaces/blob/main/PRIVACY.md`
- **Store Icon**: `store-assets/icon-128.png` (or `icon-512.png`)
- **Screenshots to upload** (`store-assets/`):
  1. `Simple Spaces - Screenshot 1.png` — *Personal workspace with soft blue dynamic theme tint* / *Espace Personnel avec teinte dynamique bleue*
  2. `Simple Spaces - Screenshot 2.png` — *Work workspace with soft crimson dynamic theme tint* / *Espace Professionnel avec teinte dynamique rouge*
  3. `Simple Spaces - Screenshot 3.png` — *Finance workspace with emerald dynamic theme tint* / *Espace Finances avec teinte dynamique émeraude*
  4. `Simple Spaces - Screenshot 4.png` — *Shopping workspace with warm amber dynamic theme tint* / *Espace Achats avec teinte dynamique jaune*
  5. `Simple Spaces - Screenshot 5 - Preferences.png` — *Clean Preferences page (appearance controls, spaces, Lucide icons)* / *Page Préférences (apparence, espaces, icônes Lucide)*

---

## Summary (≤ 250 characters)

### English (109 chars)
Simple, discreet, yet immersive workspaces for Firefox’s native vertical tabs, with dynamic theme tinting.

### Français (117 chars)
Des espaces de travail simples, discrets mais immersifs pour les onglets verticaux natifs de Firefox, avec teintes dynamiques sur le thème.

---

## Description (AMO Store Page)

### English

**Simple Spaces** adds clean, discreet, yet immersive workspaces right alongside Firefox’s native vertical tabs — without replacing your browser or overloading it with heavy UI.

Each workspace isolates its own tabs while dynamically tinting your Firefox theme so you immediately feel which context you are in (Personal, Work, Finance, Shopping, Leisure, or your own custom spaces).

**Key Features**
- **Clean per-window workspaces**: Switch effortlessly between spaces (`tabs.hide()` / `tabs.show()`). Background tabs stay alive in memory, and each space remembers its last active tab.
- **Immersive dynamic Firefox theming**: Choose between *No tint*, *Subtle tint*, or *Rich tint* to apply soft matching gradients to Firefox’s toolbar and sidebar (light & dark mode aware).
- **Discreet & customizable layout**: Toggle label visibility (*No label*, *Dynamic label* on active space only, or *Label*) and tab counters (*No counter*, *Dynamic counter*, or *Counter*).
- **Per-space audio mute toggle**: When a tab in a space plays audio, a speaker button appears under the space icon so you can mute or unmute that space in one click.
- **Drag & drop everywhere**: Reorder spaces directly in the sidebar or Preferences, and drag links onto any space icon to open them there.
- **Fast tab management**: Right-click a tab to move it to another space (automatically following the active tab and placing it at the bottom of the target space), `Shift + click` a space to move the active tab silently, or middle/right-click a space to open a new tab or close its tabs.
- **Optional Firefox Containers**: Bind a Container to any space to isolate cookies and sessions per context.
- **Auto-routing rules ("Always open here")**: Automatically open chosen domains in their assigned space.
- **100% local & open source**: No accounts, no analytics, no network requests. Includes JSON export/import backup and 12 languages.

**Optional 44px Slim Sidebar (`userChrome.css`)**
Firefox restricts extension sidebars to a minimum width and adds a header bar by default. To get the ultra-slim 44px rail next to native vertical tabs, copy the CSS snippet provided in **Simple Spaces → Preferences** into your profile’s `chrome/userChrome.css` file (optional — Simple Spaces adapts cleanly to the standard sidebar width out of the box).

---

### Français

**Simple Spaces** ajoute des espaces de travail simples, discrets mais immersifs directement à côté des onglets verticaux natifs de Firefox — sans remplacer l’interface du navigateur ni ajouter d’usine à gaz.

Chaque espace regroupe ses propres onglets tout en appliquant une teinte dynamique au thème de Firefox, pour retrouver instantanément l’ambiance de votre contexte (*Personnel*, *Professionnel*, *Finances*, *Achats*, *Loisirs*, ou vos propres espaces).

**Fonctionnalités principales**
- **Espaces isolés par fenêtre** : passez d’un espace à l’autre sans fermer vos onglets en arrière-plan, tout en conservant le dernier onglet actif de chaque espace.
- **Teintes dynamiques immersives** : choisissez entre *Aucune teinte*, *Teinte discrète* ou *Teinte prononcée* sur la fenêtre et la barre latérale (compatible thème clair et sombre).
- **Barre latérale discrète et personnalisable** : réglez l’affichage des labels (*Pas de label*, *Label dynamique* façon accordéon, ou *Label*) et des compteurs (*Pas de compteur*, *Compteur dynamique*, ou *Compteur*).
- **Contrôle du son par espace** : lorsqu’un onglet joue de l’audio dans un espace, un bouton haut-parleur apparaît sous l’icône de cet espace pour couper ou remettre le son en un clic.
- **Glisser-déposer direct** : réordonnez vos espaces directement dans la barre latérale ou les Préférences, et déposez un lien sur un espace pour l’y ouvrir.
- **Actions rapides** : clic droit sur un onglet pour le changer d’espace (avec suivi automatique s’il est actif, rangé sous les onglets existants), `Maj + clic` pour envoyer l’onglet actif sans changer d’espace, clic molette ou clic droit sur un espace.
- **Conteneurs Firefox (optionnel)** : isolez vos cookies et comptes par espace.
- **Sites favoris (« Toujours ouvrir ici »)** : ouvrez automatiquement vos sites clés dans le bon espace.
- **100 % local et open source (GPL v3)** : aucune collecte de données, aucune requête réseau, sauvegarde JSON incluse, disponible en 12 langues.

**Barre ultra-fine de 44 px (`userChrome.css`, optionnel)**
Firefox impose par défaut une largeur minimale et une barre de titre aux panneaux latéraux. Pour obtenir le rail fin de 44 px collé aux onglets verticaux natifs, collez le court snippet CSS fourni dans les **Préférences** de l’extension dans le fichier `chrome/userChrome.css` de votre profil Firefox (facultatif : l’extension s’adapte aussi automatiquement à la largeur standard).

---

## Notes for Reviewer (Mozilla AMO)

> Copy-paste into the "Notes to Reviewer" box on AMO:

Simple Spaces is a 100% local, unminified, plain JavaScript MV3 extension (no build bundler, no obfuscation, no remote scripts, no external network calls; `data_collection_permissions.required: ["none"]`).

Permissions breakdown:
- `tabs` & `tabHide`: Show/hide tabs per workspace, reorder moved tabs to the end of the target space (`tabs.move`), detect audible status, and toggle tab mute (`tabs.update({ muted })`).
- `storage` & `sessions`: Persist workspace definitions, preferences, domain rules locally (`storage.local`), and associate tab IDs with workspaces across restarts (`sessions.setTabValue` / `getTabValue`).
- `menus`: Provide tab context menu (move to space / assign domain rule), link context menu (open in space), and sidebar space context menu (`getTargetElement` inside `sidebar.html`).
- `theme`: Apply optional dynamic gradient window tinting matching the active workspace (`theme.update` / `theme.reset`).
- `contextualIdentities` & `cookies`: Optional Firefox Container integration (`cookieStoreId` passed to `tabs.create` when a user assigns a container to a workspace).

Note on UI: The Preferences page includes an optional `userChrome.css` snippet users may manually copy to slim Firefox's sidebar box down to 44px; the extension works out-of-the-box without it via an automatic wide-panel responsive fallback (`@media (min-width: 130px)` in `sidebar.css`).
