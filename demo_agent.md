# Démo agent municipal — Allô Mairie

Ce guide présente l’espace de l’agent municipal et un scénario de test. Il
porte principalement sur le suivi des signalements qui lui ont été affectés.

## Préparer la démonstration

- Démarrer le backend et vérifier qu’il répond à `http://localhost:5500`.
- À la racine du frontend, lancer `npm run dev`, puis ouvrir l’adresse indiquée
  par Vite.
- Préparer un compte existant avec le rôle `agent_municipale` et ses
  identifiants. Aucun compte ni identifiant de démonstration n’est
  préconfiguré dans ce dépôt.
- Demander à l’administrateur d’affecter au moins un signalement de test à ce
  compte avant la démonstration.

Un administrateur peut attribuer le rôle d’agent à un utilisateur existant
depuis **Nommer un agent**. Les pages de l’espace agent nécessitent une
connexion avec le rôle `agent_municipale`.

## Fonctionnalités de l’agent

- **Mes signalements assignés** (`/agent`) : consulter le nombre total de
  signalements affectés, leur statut, leur lieu, leur catégorie et leur date
  d’affectation.
- **Recherche et filtres** : rechercher par lieu, description ou catégorie et
  filtrer par statut.
- **Tri** : afficher les signalements dans l’ordre d’affectation ou les trier
  par nombre de votes, du plus élevé au plus faible ou inversement.
- **Pagination** : parcourir les pages de signalements assignés.
- **Détail** : ouvrir la fiche d’un signalement depuis la liste.
- **Navigation connectée** : consulter les signalements publics, créer un
  signalement, retrouver ses signalements personnels ou consulter ses votes.

Dans la liste assignée, les filtres de recherche et de statut s’appliquent aux
résultats chargés pour la page courante. Les indicateurs **En cours** et
**Résolus** comptent les résultats de la page affichée; l’indicateur du total
des signalements assignés présente le total renvoyé par le serveur.

L’espace agent ne propose pas de commande pour modifier le statut d’un
signalement. La mise à jour du statut est effectuée depuis l’espace
administrateur.

## Scénario de démonstration

### 1. Se connecter comme agent

1. Aller sur **Connexion** (`/Login`) et saisir les identifiants du compte
   agent de test.
2. Vérifier que l’application ouvre l’espace agent.

**Résultat attendu :** le compte `agent_municipale` arrive sur la page de ses
signalements assignés. Un compte d’un autre rôle est redirigé vers son propre
espace.

### 2. Consulter les signalements affectés

1. Présenter le total des signalements assignés et les indicateurs visibles.
2. Repérer un signalement par son lieu, sa catégorie, son statut ou sa date
   d’affectation.
3. Si plusieurs pages sont disponibles, utiliser les contrôles de pagination.

**Résultat attendu :** les signalements affectés au compte sont listés. Si
aucune affectation n’existe, la page présente un état vide explicite.

### 3. Tester la recherche et les filtres

1. Dans **Recherche**, saisir un lieu, un mot de la description ou une
   catégorie correspondant à un signalement affiché.
2. Choisir un statut, puis choisir **Tous les statuts** pour réinitialiser ce
   filtre.
3. Effacer la recherche pour réafficher les résultats de la page.

**Résultat attendu :** la liste affichée se réduit aux signalements de la page
courante qui correspondent aux critères.

### 4. Tester les tris

1. Choisir **Ordre d’affectation**.
2. Choisir ensuite **Plus de votes**, puis **Moins de votes**.

**Résultat attendu :** l’ordre des signalements change selon le tri choisi.
Les nombres de votes apparaissent lorsqu’ils sont disponibles; un message
indique si leur chargement échoue.

### 5. Ouvrir un détail et vérifier les limites de l’espace

1. Cliquer sur **Voir le détail**.
2. Vérifier les informations, le statut et les médias disponibles pour ce
   signalement.
3. Revenir à `/agent` et confirmer qu’aucun formulaire de modification du
   statut n’est proposé.

**Résultat attendu :** l’agent peut consulter le détail, mais doit contacter
l’administrateur pour demander une mise à jour du statut.

### 6. Vérifier la navigation connectée (facultatif)

1. Ouvrir **Tous les signalements** et consulter un signalement public.
2. Ouvrir **Créer un signalement** et vérifier que le formulaire est
   accessible.
3. Consulter **Mes signalements** ou **Mes votes** si le compte contient déjà
   des données.

**Résultat attendu :** les pages communes aux utilisateurs connectés restent
accessibles depuis le menu de l’agent.

## Vérifications complémentaires

- Essayer une recherche sans résultat, puis réinitialiser les filtres.
- Tester le menu sur mobile et la pagination lorsqu’il y a plusieurs pages.
- Vérifier les messages de chargement, d’erreur et d’état vide.
- Utiliser uniquement des comptes et des données de test.
