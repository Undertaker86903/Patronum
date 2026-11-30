# Fiche de recherche 2 : Angular et Tailwind

## Sommaire

9. [Composant Angular](#9-composant-angular)
10. [Service Angular et appels HTTP](#10-service-angular-et-appels-http)
11. [Routing et route dynamique](#11-routing-et-route-dynamique)
12. [Tailwind et Angular](#12-tailwind-et-angular)
13. [Stocker un token côté navigateur](#13-stocker-un-token-côté-navigateur)

---

## 9. Composant Angular

Un **composant** est une brique d'interface : une barre de navigation, une carte d'article, une liste, un formulaire. Une page est un assemblage de composants, chacun indépendant et réutilisable.

Un composant sépare trois responsabilités :

| Partie | Fichier | Rôle |
|---|---|---|
| Logique | `.ts` (TypeScript) | Données, événements, comportement |
| Template | `.html` | Ce qui est affiché |
| Style | `.css` | Apparence propre au composant |

Le décorateur `@Component` relie les trois. Le `selector` est le nom de la balise HTML qui permet d'utiliser le composant ailleurs (`<app-article />`).

```ts
// article.component.ts
@Component({
  selector: 'app-article',
  templateUrl: './article.component.html',
  styleUrl: './article.component.css'
})
export class ArticleComponent {
  title = 'Mon premier article';
}
```

```html
<!-- article.component.html -->
<h2>{{ title }}</h2>
```

```css
/* article.component.css */
h2 {
  color: blue;
}
```

`{{ title }}` est de l'**interpolation** : Angular remplace l'expression par la valeur de l'attribut `title`. Par défaut, le CSS d'un composant est **encapsulé** : il ne s'applique qu'à lui et ne fuit pas sur le reste de la page.

### Sources

- [Angular, Components](https://angular.dev/guide/components)
- [Angular, Anatomy of a component](https://angular.dev/guide/components/anatomy-of-components) 
- [Angular, Template syntax](https://angular.dev/guide/templates)
- [Tutoriel officiel Angular](https://angular.dev/tutorials)

---

## 10. Service Angular et appels HTTP

Un **service** est une classe qui porte une fonctionnalité partagée entre plusieurs composants (appels à l'API, état partagé, authentification). Il est fourni par l'**injection de dépendances** d'Angular, exactement comme les beans côté Spring.

### Pourquoi placer les appels HTTP dans un service ?

- **Séparation des responsabilités** : le composant s'occupe de l'affichage, le service des données.
- **Réutilisation** : plusieurs composants peuvent utiliser le même appel sans le recopier.
- **Maintenance** : si l'URL ou le format de l'API change, on corrige à un seul endroit.
- **Tests** : on peut remplacer le service par une fausse version pour tester un composant.

L'URL de l'API se définit **une seule fois**, dans les fichiers d'environnement (`environment.ts`).

```ts
// article.service.ts
@Injectable({ providedIn: 'root' })
export class ArticleService {
  private http = inject(HttpClient);

  getArticles(): Observable<Article[]> {
    return this.http.get<Article[]>(`${environment.apiUrl}/articles`);
  }
}
```

```ts
// app.config.ts : HttpClient doit être activé une fois pour toute l'application
export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideHttpClient()]
};
```

```ts
// article-liste.component.ts
export class ArticleListeComponent {
  articles$ = inject(ArticleService).getArticles();
}
```

```html
<!-- article-liste.component.html -->
@for (article of articles$ | async; track article.slug) {
  <app-article-card [article]="article" />
}
```

Un **Observable** (RxJS) représente des données qui arrivent plus tard, ici la réponse de l'API. Le pipe `async` s'abonne à l'Observable dans le template et s'en désabonne automatiquement.

### Sources

- [Angular, Making HTTP requests](https://angular.dev/guide/http)
- [Angular, Setting up HttpClient](https://angular.dev/guide/http/setup)
- [Angular, Dependency injection](https://angular.dev/guide/di)
- [RxJS, documentation](https://rxjs.dev/guide/overview)

---

## 11. Routing et route dynamique

Le **routing** associe une URL à un composant. L'application est une **SPA** (Single Page Application) : Angular change l'affichage et l'URL sans recharger toute la page.

Une route peut contenir un **paramètre** (préfixé par `:`). Ainsi `/articles/le-balai-de-harry` et `/articles/hedwige` utilisent **le même composant**, qui récupère le slug dans l'URL puis demande l'article correspondant à l'API.

```ts
// app.routes.ts
export const routes: Routes = [
  { path: '', component: AccueilComponent },
  { path: 'articles/:slug', component: ArticleDetailComponent },
  { path: '**', component: IntrouvableComponent } // toute URL inconnue
];
```

```ts
// article-detail.component.ts
export class ArticleDetailComponent {
  private route = inject(ActivatedRoute);
  private service = inject(ArticleService);

  article$ = this.route.paramMap.pipe(
    map(params => params.get('slug')!),
    switchMap(slug => this.service.getBySlug(slug))
  );
}
```

Point de vigilance : on peut lire le slug avec `this.route.snapshot.paramMap.get('slug')`, mais le `snapshot` est une **photo prise une seule fois**. Si l'utilisateur passe de `/articles/a` à `/articles/b`, Angular réutilise le même composant et le snapshot ne se met pas à jour. S'abonner à `paramMap` (comme ci-dessus) règle ce problème.

La route `**` (wildcard) en dernier sert de page « introuvable ».

### Sources

- [Angular, Routing](https://angular.dev/guide/routing)
- [Angular, Define routes](https://angular.dev/guide/routing/define-routes)
- [Angular, Read route state](https://angular.dev/guide/routing/read-route-state)

---

## 12. Tailwind et Angular

**Tailwind CSS** est un framework CSS « utility-first » : au lieu d'écrire du CSS, on compose le style avec de petites classes prédéfinies directement dans le HTML (`px-4`, `rounded-lg`, `bg-blue-600`).

### Intégration à Angular

Tailwind s'installe comme dépendance du projet, se branche sur le traitement CSS d'Angular via PostCSS, puis est importé une fois dans le fichier de styles global (avec Tailwind v4 : `@import "tailwindcss";` dans `styles.css`). Les classes sont ensuite utilisables dans tous les templates. La procédure exacte dépend de la version : on suit le guide officiel « Angular » de Tailwind.

### Éviter de répéter les longues listes de classes

1. **Composants Angular réutilisables** (solution préférée) : un composant `app-button` ou `app-card` contient la liste de classes une seule fois. C'est le bon choix dès qu'il y a aussi de la logique ou de la structure HTML commune.
2. **`@apply`** : regroupe des classes Tailwind dans une classe CSS nommée. Pratique pour un petit élément sans structure, mais la documentation Tailwind recommande de ne pas en abuser.
3. **Variables de thème** (`@theme` en v4) pour centraliser couleurs et espacements, au lieu de répéter des valeurs.

```html
<!-- Avant : classes répétées partout -->
<button class="bg-blue-600 text-white px-4 py-2 rounded-lg">Valider</button>
```

```css
/* Option @apply */
.btn-primary {
  @apply bg-blue-600 text-white px-4 py-2 rounded-lg;
}
```

```html
<!-- Option composant -->
<app-button label="Valider" />
```

Dans le projet, on n'utilise **jamais** `style=""` dans les templates : tout passe par Tailwind ou le CSS du composant.

### Sources

- [Tailwind CSS, installation avec Angular](https://tailwindcss.com/docs/installation/framework-guides/angular)
- [Tailwind CSS, Reusing styles](https://tailwindcss.com/docs/reusing-styles)
- [Tailwind CSS, Functions and directives](https://tailwindcss.com/docs/functions-and-directives)
- [Angular, Styling components](https://angular.dev/guide/components/styling)

---

## 13. Stocker un token côté navigateur

Le **token** prouve l'identité de l'utilisateur à chaque requête. Où le garder ? Deux attaques sont à connaître :

- **XSS** (Cross-Site Scripting) : un attaquant arrive à faire exécuter son script JavaScript dans votre page. Ce script peut lire tout ce que JavaScript peut lire.
- **CSRF** (Cross-Site Request Forgery) : un site malveillant déclenche une requête vers votre site en profitant du fait que le navigateur envoie automatiquement les cookies.

| Option | Durée | Lisible par JavaScript ? | Risque principal |
|---|---|---|---|
| `localStorage` | Persiste après fermeture | Oui | Vol du token en cas de XSS |
| `sessionStorage` | Jusqu'à la fermeture de l'onglet | Oui | Vol du token en cas de XSS |
| Cookie `HttpOnly` + `Secure` + `SameSite` | Configurable | **Non** | CSRF, à compenser avec `SameSite` et/ou un jeton anti-CSRF |

- `HttpOnly` : le cookie est invisible pour JavaScript, donc un XSS ne peut pas le voler.
- `Secure` : le cookie n'est envoyé qu'en HTTPS.
- `SameSite` : limite l'envoi du cookie lors de requêtes venant d'un autre site, ce qui réduit le risque CSRF.

```
Set-Cookie: authToken=valeur; HttpOnly; Secure; SameSite=Strict; Path=/
```

Conclusion : pour une application web, un **cookie HttpOnly, Secure, SameSite** est en général la meilleure option. `localStorage` n'est pas un lieu sûr pour un token, même si c'est la solution la plus répandue dans les tutoriels. Angular échappe par défaut le contenu des templates, ce qui limite les XSS, mais ne les élimine pas (par exemple avec `innerHTML` ou des dépendances compromises).

### Sources

- [OWASP, Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [OWASP, HTML5 Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)
- [OWASP, XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP, CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [MDN, Cookies HTTP](https://developer.mozilla.org/fr/docs/Web/HTTP/Guides/Cookies)
- [Angular, Security](https://angular.dev/best-practices/security)
