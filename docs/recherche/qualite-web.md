# Fiche de recherche 3 : Qualité web

## Sommaire

14. [HTML sémantique et titres](#14-html-sémantique-et-titres)
15. [Images sur le web](#15-images-sur-le-web)
16. [Slug et pages générées depuis des données](#16-slug-et-pages-générées-depuis-des-données)

---

## 14. HTML sémantique et titres

Une balise **sémantique** décrit le **sens** du contenu, pas seulement son apparence. Un `<div>` ne dit rien, alors que `<nav>` dit « ici, la navigation ». Cela profite :

- à l'**accessibilité** : les lecteurs d'écran utilisent ces zones (appelées *landmarks*) pour permettre de sauter directement au contenu principal ou à la navigation ;
- au **référencement** (SEO) : les moteurs de recherche comprennent mieux la structure ;
- à la **maintenance** : le code est plus lisible.

### Principales balises

| Balise | Rôle |
|---|---|
| `<header>` | En-tête de la page ou d'une section |
| `<nav>` | Bloc de liens de navigation principaux |
| `<main>` | Contenu principal, **un seul par page** |
| `<article>` | Contenu autonome qui a du sens seul (une fiche, un billet) |
| `<section>` | Partie thématique, avec en général un titre |
| `<aside>` | Contenu complémentaire |
| `<footer>` | Pied de page ou de section |

### Hiérarchie des titres

- `<h1>` : le titre principal de la page, **un seul par page**.
- `<h2>` : les grandes sections ; `<h3>` : les sous-sections d'un `h2`, etc.
- On ne **saute pas de niveau** (pas de `h1` puis `h4`).
- On choisit un niveau pour sa **place dans la structure**, jamais pour sa taille : la taille se règle en CSS (avec Tailwind, par exemple `text-lg`).

```html
<header>
  <a href="/">Mon site web</a>
  <nav>
    <a href="/">Accueil</a>
    <a href="/articles">Articles</a>
  </nav>
</header>

<main>
  <article>
    <h1>Mon premier article</h1>
    <section>
      <h2>Présentation</h2>
      <p>Contenu de l'article.</p>
    </section>
  </article>
</main>

<footer>
  <p>© Mon site web</p>
</footer>
```

Ici, le `h1` est le titre de la **page** (l'article), et le nom du site dans le header est un simple lien, pour respecter la règle d'un seul `h1` par page.

### Sources

- [MDN, Référence des éléments HTML](https://developer.mozilla.org/fr/docs/Web/HTML/Element)
- [MDN, Éléments de titre h1 à h6](https://developer.mozilla.org/fr/docs/Web/HTML/Element/Heading_Elements)
- [MDN, Sémantique](https://developer.mozilla.org/fr/docs/Glossary/Semantics)
- [web.dev, Learn HTML](https://web.dev/learn/html)
- [W3C WAI, Page structure tutorial](https://www.w3.org/WAI/tutorials/page-structure/)

---

## 15. Images sur le web

### Formats

| Format | Usage principal | Remarques |
|---|---|---|
| **WebP** | Photos et images en général | Très bon compromis poids et qualité, supporté partout aujourd'hui |
| **AVIF** | Photos, compression maximale | Plus léger que WebP, encodage plus lent |
| **JPEG** | Photos classiques | Très compatible, plus lourd que WebP |
| **PNG** | Images avec transparence, captures | Sans perte, souvent lourd pour les photos |
| **SVG** | Logos, icônes, illustrations | Vectoriel : net à toutes les tailles, très léger |

### Bonnes pratiques

- **Nommer** explicitement : minuscules, tirets, sans espace ni accent, de préférence d'après le contenu ou le slug (`balai-de-harry.webp`, pas `IMG_4521 (1).JPG`).
- **Dimensionner** pour l'usage réel : inutile de servir une photo de 4000 px dans une carte de 300 px. On peut proposer plusieurs tailles avec `srcset`.
- **Compresser** pour réduire le poids (outils : Squoosh, `cwebp`, ImageMagick).
- **`alt`** : un texte alternatif qui décrit l'image pour les lecteurs d'écran ; vide (`alt=""`) si l'image est purement décorative.
- **`width` et `height`** : évitent que la page « saute » pendant le chargement (mesuré par le CLS, Cumulative Layout Shift).
- **`loading="lazy"`** : le navigateur ne charge l'image que lorsqu'elle approche de l'écran. À utiliser pour les images **hors écran au chargement**, mais pas pour la toute première image visible (elle doit s'afficher le plus vite possible).

```html
<img
  src="/images/balai-de-harry.webp"
  alt="Balai de sorcier posé sur un bureau en bois"
  width="800"
  height="500"
  loading="lazy"
/>
```

La balise `<picture>` permet de proposer plusieurs formats, le navigateur prenant le premier qu'il comprend :

```html
<picture>
  <source srcset="/images/balai-de-harry.avif" type="image/avif" />
  <source srcset="/images/balai-de-harry.webp" type="image/webp" />
  <img src="/images/balai-de-harry.jpg" alt="Balai de sorcier posé sur un bureau en bois" />
</picture>
```

### Sources

- [MDN, Guide des types d'images](https://developer.mozilla.org/fr/docs/Web/Media/Guides/Formats/Image_types)
- [MDN, Élément img](https://developer.mozilla.org/fr/docs/Web/HTML/Element/img)
- [MDN, Images responsives](https://developer.mozilla.org/fr/docs/Learn_web_development/Core/Structuring_content/HTML_images)
- [web.dev, Learn Images](https://web.dev/learn/images)
- [web.dev, Browser-level image lazy loading](https://web.dev/articles/browser-level-image-lazy-loading)
- [Squoosh, outil de compression](https://squoosh.app/)

---

## 16. Slug et pages générées depuis des données

### Qu'est-ce qu'un slug ?

Un **slug** est la partie lisible d'une URL qui identifie un contenu, dérivée de son titre : minuscules, sans accents ni caractères spéciaux, mots séparés par des tirets.

| Élément | Exemple |
|---|---|
| Titre | Le Balai de Harry Potter |
| Slug | `le-balai-de-harry-potter` |
| URL | `/articles/le-balai-de-harry-potter` |

Un slug est **unique** (il identifie un seul contenu) et stable (si on le change, les anciens liens cassent). Il rend l'URL lisible pour les humains et utile pour le référencement.

### Pourquoi générer les pages depuis des données ?

Créer une page par contenu (un composant ou un fichier HTML par article) pose des problèmes : duplication massive du même code, correction à répéter partout, ajout d'un contenu qui demande de modifier le code. À l'inverse, **un seul modèle de page** alimenté par la base :

- supprime la duplication (principe **DRY**, Don't Repeat Yourself) ;
- permet d'ajouter un article en base **sans toucher au code** ;
- centralise la mise en page : une correction profite à tous les articles ;
- gère proprement les cas d'erreur : un slug inconnu renvoie une 404 au lieu d'une page vide.

Côté back-end, la colonne `slug` est unique en base :

```java
@Entity
public class Article {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(nullable = false, unique = true)
    private String slug;

    private String content;
}
```

Côté Angular, une seule route dynamique sert tous les articles :

```ts
const routes: Routes = [
  { path: 'articles/:slug', component: ArticleDetailComponent }
];
```

Le composant lit le slug dans l'URL, l'envoie à l'API (`GET /api/articles/{slug}`), et affiche le résultat. Le même composant peut afficher des centaines d'articles différents.

### Sources

- [MDN, Slug](https://developer.mozilla.org/fr/docs/Glossary/Slug)
- [Angular, Define routes](https://angular.dev/guide/routing/define-routes)
- [Angular, Making HTTP requests](https://angular.dev/guide/http)
- [Jakarta Persistence, contraintes de colonne](https://jakarta.ee/specifications/persistence/)
- [Google Search Central, structure des URL](https://developers.google.com/search/docs/crawling-indexing/url-structure)
