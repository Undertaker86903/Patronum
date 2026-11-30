# Fiche de recherche 1 : Java et Spring Boot

## Sommaire

1. [Spring Boot et injection de dépendances](#1-spring-boot-et-injection-de-dépendances)
2. [Architecture en couches](#2-architecture-en-couches-controller--service--repository)
3. [Entité JPA et DTO](#3-entité-jpa-et-dto)
4. [Spring Data JPA et PostgreSQL](#4-spring-data-jpa-et-postgresql)
5. [Stocker un mot de passe : hachage et BCrypt](#5-stocker-un-mot-de-passe--hachage-et-bcrypt)
6. [Spring Security, session et JWT](#6-spring-security-session-et-jwt)
7. [Injection SQL et JPA](#7-injection-sql-et-jpa)
8. [Tests avec JUnit et Spring Boot](#8-tests-avec-junit-et-spring-boot)

---

## 1. Spring Boot et injection de dépendances

### Qu'est-ce que Spring Boot apporte par rapport à Java seul ?

Java est un **langage** : il permet d'écrire des classes et des méthodes, mais ne fournit pas de quoi construire une application web complète. **Spring Framework** ajoute une boîte à outils (injection de dépendances, web, accès aux données, sécurité). **Spring Boot** se construit par-dessus et supprime la configuration fastidieuse :

- **Starters** : des dépendances regroupées par besoin. Par exemple `spring-boot-starter-web` embarque tout ce qu'il faut pour une API REST.
- **Auto-configuration** : Spring Boot détecte ce qui est présent dans le projet et le configure tout seul (par exemple une connexion à la base si un driver PostgreSQL est présent).
- **Serveur embarqué** : Tomcat est inclus dans l'application, donc on la lance avec un simple `java -jar` sans installer de serveur à part.
- **Configuration centralisée** dans `application.properties` ou `application.yml`.

### Qu'est-ce que l'injection de dépendances ?

Une **dépendance** est un objet dont une classe a besoin pour fonctionner. Avec l'injection de dépendances, la classe ne crée pas cet objet elle-même (pas de `new`) : elle le **reçoit de l'extérieur**. C'est Spring qui construit les objets (appelés **beans**) et qui les fournit là où ils sont demandés. Ce principe s'appelle l'**inversion de contrôle** (IoC) : ce n'est plus la classe qui contrôle la création de ses dépendances.

Avantages : code moins couplé, changement d'implémentation facile, tests simples (on peut passer une fausse dépendance).

L'**injection par constructeur** est la forme recommandée : les dépendances sont obligatoires, peuvent être `final`, et la classe reste testable sans Spring.

```java
@Service
public class ArticleService {
    public String getMessage() {
        return "Bonjour depuis Spring Boot";
    }
}

@RestController
public class ArticleController {

    private final ArticleService service;

    // Spring voit ce constructeur et fournit lui-même l'ArticleService
    public ArticleController(ArticleService service) {
        this.service = service;
    }
}
```

### Sources

- [Spring Boot, présentation officielle](https://spring.io/projects/spring-boot)
- [Documentation de référence Spring Boot](https://docs.spring.io/spring-boot/index.html)
- [Spring Framework, injection de dépendances](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)
- [Guide Spring : Building a RESTful Web Service](https://spring.io/guides/gs/rest-service)

---

## 2. Architecture en couches : controller / service / repository

Une architecture en couches sépare les responsabilités. Chaque couche a **un seul rôle** et ne parle qu'à la couche juste en dessous, ce qui rend le code plus lisible, plus testable et plus facile à faire évoluer.

| Couche | Annotation | Rôle | Parle à |
|---|---|---|---|
| Controller | `@RestController` | Reçoit les requêtes HTTP, renvoie les réponses et les codes de statut (200, 404...) | le service uniquement |
| Service | `@Service` | Contient la logique métier et les traitements | le repository |
| Repository | interface `JpaRepository` | Lit et écrit dans la base de données | la base |

```
Navigateur  ->  Controller  ->  Service  ->  Repository  ->  PostgreSQL
```

Règle importante : le contrôleur n'appelle **jamais** le repository directement, et le repository ne contient aucune logique métier.

```java
@RestController
@RequestMapping("/api/articles")
public class ArticleController {

    private final ArticleService service;

    public ArticleController(ArticleService service) {
        this.service = service;
    }

    @GetMapping
    public List<ArticleDto> getArticles() {
        return service.findAll();
    }
}

@Service
public class ArticleService {

    private final ArticleRepository repository;

    public ArticleService(ArticleRepository repository) {
        this.repository = repository;
    }

    public List<ArticleDto> findAll() {
        return repository.findAll().stream()
                .map(a -> new ArticleDto(a.getSlug(), a.getTitle()))
                .toList();
    }
}

public interface ArticleRepository extends JpaRepository<Article, Long> {
    Optional<Article> findBySlug(String slug);
}
```

Le contrôleur reçoit la demande, le service fait le traitement, le repository récupère les données. L'API renvoie un DTO (voir question 3), jamais l'entité.

### Sources

- [Spring Web MVC](https://docs.spring.io/spring-framework/reference/web/webmvc.html)
- [Spring Data JPA, documentation de référence](https://docs.spring.io/spring-data/jpa/reference/)
- [Guide Spring : Accessing Data with JPA](https://spring.io/guides/gs/accessing-data-jpa)

---

## 3. Entité JPA et DTO

### Entité JPA

**JPA** (Jakarta Persistence API) est la norme Java pour relier des objets à une base relationnelle. Une **entité** est une classe Java annotée `@Entity` qui représente une **table** : chaque objet correspond à une **ligne**, chaque attribut à une **colonne**.

### DTO

Un **DTO** (Data Transfer Object) est un objet simple, créé uniquement pour transporter des données entre le serveur et le client. On y met seulement ce qu'on veut exposer.

### Pourquoi ne pas renvoyer directement une entité au front ?

- **Sécurité** : l'entité peut contenir des champs sensibles (mot de passe haché, rôle, e-mail).
- **Contrôle** : on choisit précisément les données envoyées, et la liste et le détail peuvent avoir chacun leur DTO.
- **Découplage** : si la base change (renommage d'une colonne), le contrat de l'API reste stable.
- **Problèmes techniques** : relations bidirectionnelles qui provoquent une boucle infinie à la sérialisation JSON, chargement paresseux (`LazyInitializationException`), données inutiles envoyées.

```java
@Entity
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;
    private String passwordHash;
    // getters et setters
}

// Le DTO ne contient pas le mot de passe
public record UserDto(Long id, String username) {}

// Conversion faite dans le service
UserDto dto = new UserDto(user.getId(), user.getUsername());
```

### Sources

- [Jakarta Persistence](https://jakarta.ee/specifications/persistence/)
- [Spring Web MVC, valeurs de retour des contrôleurs](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/return-types.html)
- [Baeldung : le pattern DTO](https://www.baeldung.com/java-dto-pattern)

---

## 4. Spring Data JPA et PostgreSQL

Spring Data JPA permet de manipuler la base avec des objets Java, sans écrire chaque requête SQL à la main. La chaîne de communication est la suivante :

```
Repository (Spring Data JPA)  ->  Hibernate (implémentation de JPA)  ->  Driver JDBC PostgreSQL  ->  PostgreSQL
```

- **Hibernate** transforme les objets Java en requêtes SQL (c'est un **ORM**, Object-Relational Mapping).
- **JDBC** est l'API Java standard pour parler à une base, et le **driver PostgreSQL** l'implémente.
- Spring Boot ajoute un **pool de connexions** (HikariCP), c'est-à-dire un stock de connexions réutilisables, plus rapide que d'en ouvrir une à chaque requête.

### Où se configure la connexion ?

Dans `src/main/resources/application.properties` (ou `application.yml`), mais avec des **variables d'environnement** pour les valeurs sensibles :

```properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USER}
spring.datasource.password=${DB_PASSWORD}

# validate : Hibernate vérifie que le schéma correspond aux entités, sans le modifier
spring.jpa.hibernate.ddl-auto=validate
```

Les valeurs réelles vivent dans un fichier `.env` (ignoré par Git), et un fichier `.env.example` sans vrais secrets est commité pour documenter les variables attendues :

```dotenv
# .env.example
DB_URL=jdbc:postgresql://db:5432/ma_base
DB_USER=mon_utilisateur
DB_PASSWORD=change-me
```

### Où ne doit-on PAS écrire le mot de passe ?

- dans le code Java ;
- dans un `application.properties` commité avec la valeur en clair ;
- dans le `docker-compose.yml` ou le `Dockerfile` commités ;
- dans le README, une issue ou une capture d'écran ;
- dans l'historique Git : même supprimé ensuite, un secret commité reste lisible dans les anciens commits, et il faut alors le considérer comme compromis et le changer.

### Sources

- [Spring Boot, bases de données SQL](https://docs.spring.io/spring-boot/reference/data/sql.html)
- [Spring Boot, configuration externalisée](https://docs.spring.io/spring-boot/reference/features/external-config.html)
- [Documentation du driver JDBC PostgreSQL](https://jdbc.postgresql.org/documentation/)
- [Documentation Hibernate ORM](https://hibernate.org/orm/documentation/)
- [The Twelve-Factor App : configuration](https://12factor.net/config)

---

## 5. Stocker un mot de passe : hachage et BCrypt

Un mot de passe ne doit **jamais** être stocké en clair : si la base fuit, tous les comptes sont compromis immédiatement.

### Hachage

Le **hachage** transforme une donnée en une empreinte de taille fixe. Il est **à sens unique** : on ne peut pas retrouver le mot de passe à partir de l'empreinte. Pour vérifier une connexion, on hache le mot de passe saisi et on compare les deux empreintes.

Attention : MD5 ou SHA-256 seuls ne conviennent pas aux mots de passe, car ils sont très rapides et un attaquant peut tester des milliards de combinaisons par seconde.

### BCrypt

**BCrypt** est un algorithme conçu pour les mots de passe, volontairement **lent** :

- **Sel (salt)** : une valeur aléatoire ajoutée avant le hachage. Deux utilisateurs avec le même mot de passe ont donc deux empreintes différentes, et les tables précalculées (« rainbow tables ») deviennent inutiles. Le sel est stocké dans l'empreinte elle-même.
- **Facteur de coût** : règle le nombre de calculs. On peut l'augmenter avec les années pour suivre la puissance des machines.

Une empreinte BCrypt ressemble à `$2a$10$N9qo8uLOickgx2ZMRZoMye...` (version, coût, sel, hachage).

```java
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}

// À l'inscription : on stocke uniquement le hash
String hash = encoder.encode(motDePasseSaisi);

// À la connexion : on compare, on ne déchiffre jamais
boolean ok = encoder.matches(motDePasseSaisi, hashEnBase);
```

L'OWASP recommande aujourd'hui Argon2id en premier choix, et BCrypt reste une option acceptable et très répandue dans l'écosystème Spring.

### Sources

- [Spring Security, Password Storage](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html)
- [OWASP, Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP Top 10](https://owasp.org/Top10/)

---

## 6. Spring Security, session et JWT

### À quoi sert Spring Security ?

C'est le framework de sécurité de Spring. Il s'intercale **avant** les contrôleurs, via une chaîne de filtres, et gère :

- l'**authentification** : prouver qui on est (identifiant et mot de passe) ;
- l'**autorisation** : vérifier ce qu'on a le droit de faire (route publique, route réservée aux connectés, rôles) ;
- la protection contre des attaques courantes (CSRF, en-têtes de sécurité, gestion du CORS).

### Session ou token ?

| | Session | Token JWT |
|---|---|---|
| Où est l'état ? | Côté **serveur** (mémoire ou base) | Dans le **token**, côté client |
| Ce que le client garde | Un identifiant de session (cookie) | Le token signé |
| Avantages | Simple, révocation facile (on supprime la session) | Sans état (« stateless »), pratique pour une API consommée par un front séparé |
| Inconvénients | Le serveur doit mémoriser les sessions | Révocation difficile avant expiration, token à stocker avec soin côté client |

Un **JWT** (JSON Web Token) est une chaîne en trois parties séparées par des points : `en-tête.contenu.signature`. Le contenu (payload) porte des informations comme l'identifiant de l'utilisateur et la date d'expiration. La signature permet au serveur de vérifier que le token n'a pas été modifié.

Attention : un JWT est **signé**, pas **chiffré**. Le contenu est simplement encodé en Base64 et lisible par tous. Il ne faut donc jamais y mettre de données confidentielles.

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**", "/api/articles/**").permitAll()
                .requestMatchers("/api/favoris/**").authenticated()
                .anyRequest().denyAll()
            )
            .build();
    }
}
```

Cette configuration laisse publiques l'authentification et la lecture des articles, exige d'être connecté pour les favoris et refuse tout le reste par défaut (principe du moindre privilège).

### Sources

- [Documentation officielle Spring Security](https://docs.spring.io/spring-security/reference/index.html)
- [RFC 7519, JSON Web Token](https://datatracker.ietf.org/doc/html/rfc7519)
- [OWASP, Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP, JSON Web Token Cheat Sheet for Java](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [Guide Spring : Securing a Web Application](https://spring.io/guides/gs/securing-web)

---

## 7. Injection SQL et JPA

Une **injection SQL** est une faille qui apparaît quand une application **colle directement** des données saisies par l'utilisateur dans une requête SQL. L'attaquant peut alors modifier la requête pour lire, modifier ou supprimer des données, ou contourner une connexion.

### Exemple vulnérable (à ne jamais faire)

```java
String sql = "SELECT * FROM users WHERE username = '" + name + "'";
```

Si l'utilisateur saisit `' OR '1'='1`, la requête devient :

```sql
SELECT * FROM users WHERE username = '' OR '1'='1'
```

La condition est toujours vraie, donc tous les utilisateurs sont renvoyés.

### Comment JPA protège

Avec JPA, on utilise des **requêtes paramétrées** : la requête et les valeurs voyagent séparément, et la base traite toujours la valeur comme une **donnée**, jamais comme du SQL.

```java
// Méthode dérivée du nom : Spring génère la requête paramétrée
Optional<User> findByUsername(String username);

// Requête JPQL (le « SQL » orienté objets de JPA) avec paramètre nommé
@Query("SELECT u FROM User u WHERE u.username = :name")
Optional<User> findByUsernameQuery(@Param("name") String name);
```

### Limites à connaître

- La protection ne vaut que si on utilise bien les paramètres : une `@Query` ou une requête native construite par **concaténation** de chaînes reste vulnérable.
- La validation des entrées (taille, format) reste utile en complément, mais ne remplace pas les requêtes paramétrées.

### Sources

- [Spring Data JPA, Query Methods](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html)
- [OWASP, SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [OWASP Top 10, A03 Injection](https://owasp.org/Top10/)

---

## 8. Tests avec JUnit et Spring Boot

Les tests vérifient que le code fonctionne et protègent contre les **régressions** (une modification qui casse quelque chose qui marchait).

- **Test unitaire** : vérifie une petite partie isolée (une méthode de service). Il est rapide et ne démarre pas Spring. Les dépendances sont remplacées par des **mocks** (fausses versions), avec **Mockito**.
- **Test d'intégration** : vérifie que plusieurs éléments marchent ensemble (contrôleur, service, éventuellement base). Il démarre le contexte Spring avec `@SpringBootTest`, donc il est plus lent.

Un bon test suit le schéma **Arrange / Act / Assert** : préparer, exécuter, vérifier.

### Test unitaire : le service renvoie une erreur si le slug n'existe pas

```java
@ExtendWith(MockitoExtension.class)
class ArticleServiceTest {

    @Mock
    ArticleRepository repository;

    @InjectMocks
    ArticleService service;

    @Test
    void shouldThrowWhenSlugUnknown() {
        // Arrange : le faux repository ne trouve rien
        when(repository.findBySlug("inconnu")).thenReturn(Optional.empty());

        // Act + Assert
        assertThrows(ArticleNotFoundException.class,
                () -> service.findBySlug("inconnu"));
    }
}
```

### Test d'intégration : l'endpoint répond 404 pour un slug inconnu

```java
@SpringBootTest
@AutoConfigureMockMvc
class ArticleControllerIT {

    @Autowired
    MockMvc mockMvc;

    @Test
    void shouldReturn404WhenSlugUnknown() throws Exception {
        mockMvc.perform(get("/api/articles/inconnu"))
               .andExpect(status().isNotFound());
    }
}
```

`@Test` marque une méthode de test, `@SpringBootTest` démarre l'application, et `MockMvc` simule des requêtes HTTP sans lancer de vrai serveur.

### Sources

- [JUnit 5, User Guide](https://junit.org/junit5/docs/current/user-guide/)
- [Spring Boot, Testing](https://docs.spring.io/spring-boot/reference/testing/index.html)
- [Guide Spring : Testing the Web Layer](https://spring.io/guides/gs/testing-web)
- [Mockito, documentation](https://site.mockito.org/)
- [Baeldung : Testing in Spring Boot](https://www.baeldung.com/spring-boot-testing)
