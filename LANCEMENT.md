# Lancer Patronum

Ce fichier explique comment démarrer le projet sur votre machine. C'est le seul document fiable du dépôt : pour tout le reste, à vous de jouer.

> **Attention** : ce projet contient volontairement des failles de sécurité. Il ne doit **jamais** être déployé en ligne ni exposé sur un réseau public.

## Prérequis

- **Docker Desktop** installé et démarré (Windows, macOS ou Linux) : <https://www.docker.com/products/docker-desktop/>
- **Git**
- Les ports **4200**, **8080** et **5432** libres sur votre machine (arrêtez un éventuel PostgreSQL local).

Vous n'avez **pas** besoin d'installer Java, Maven, Node ou PostgreSQL pour lancer le projet : tout tourne dans Docker.

## Démarrer le projet

Depuis la racine du dépôt :

```bash
docker compose up --build
```

Le premier lancement prend plusieurs minutes : Docker télécharge les images et compile le back et le front. Les lancements suivants sont beaucoup plus rapides.

Quand le terminal affiche `PATRONUM DEMARRE`, ouvrez :

| Service | Adresse |
| --- | --- |
| Site (front Angular) | <http://localhost:4200> |
| API (back Spring Boot) | <http://localhost:8080/api/articles> |
| Base de données PostgreSQL | `localhost:5432` |

## Comptes de démonstration

| Email | Mot de passe |
| --- | --- |
| `luna@exemple.fr` | `nargoles2023` |
| `test@test.fr` | `test` |

Vous pouvez aussi créer votre propre compte depuis la page d'inscription.

## Arrêter le projet

`Ctrl + C` dans le terminal, puis :

```bash
docker compose down
```

## Après une modification du code

Le code est compilé au moment du build des images. Après chaque modification, relancez :

```bash
docker compose up --build
```

## En cas de problème

| Symptôme | Solution |
| --- | --- |
| `port is already allocated` | Un autre programme utilise le port 4200, 8080 ou 5432. Arrêtez-le, ou changez le premier numéro du port dans `docker-compose.yml`. |
| Le site s'affiche mais aucun article n'apparaît | Le back n'a pas fini de démarrer. Attendez le message `PATRONUM DEMARRE`, puis rechargez la page. |
| `Cannot connect to the Docker daemon` | Docker Desktop n'est pas lancé. |
| Tout semble bloqué | `docker compose down`, puis `docker compose up --build`. |

Si le projet ne démarre toujours pas, prévenez le formateur **le jour même**.
