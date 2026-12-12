# Démo administrateur — Allô Mairie

Ce guide présente les fonctionnalités réservées au rôle **administrateur** et
un scénario pour les tester. Les actions de démonstration modifient les données
du backend : utilisez de préférence une base de test.

## Préparer la démonstration

- Démarrer le backend et vérifier qu’il répond à `http://localhost:5500`.
- À la racine du frontend, lancer `npm run dev`, puis ouvrir l’adresse indiquée
  par Vite.
- Préparer un compte existant avec le rôle `admin` et ses identifiants. Aucun
  compte ni identifiant de démonstration n’est préconfiguré dans ce dépôt.
- Préparer un utilisateur de test existant à qui attribuer le rôle d’agent, et
  au moins un signalement de test dans la commune de l’administrateur.
- Pour montrer les cartes, prévoir des signalements avec coordonnées GPS. Les
  photos ou vidéos des détails ne seront visibles que si le backend fournit
  leurs médias.

> La création publique d’un compte ne donne pas les droits administrateur.
> Si aucun compte administrateur n’existe, il doit être préparé par la personne
> qui gère l’environnement de test.

## Fonctionnalités de l’administrateur

- **Ma commune** (`/admin` ou `/macommune`) : consulter les informations de la
  commune, le nombre de signalements et leur répartition par catégorie, une
  carte des signalements géolocalisés et la liste paginée des signalements.
- **Détails d’un signalement** : ouvrir une fiche depuis la carte ou la liste.
- **Modifier le statut** : mettre à jour le statut d’un signalement. Un motif
  est obligatoire pour les statuts **Refusé** et **Rejeté**.
- **Nommer un agent** (`/usercommune`) : modifier le rôle d’un utilisateur
  existant parmi `citoyen`, `agent_municipale` et `admin`, puis confirmer le
  changement.
- **Assigner un signalement** (`/assigner`) : choisir un signalement et
  l’affecter à un agent municipal.
- **Agents et signalements** (`/agentsign`) : consulter les agents et leurs
  signalements affectés; trier ceux-ci par ordre d’affectation ou par nombre de
  votes. La liste des agents est paginée.

L’accès à ces écrans nécessite une connexion avec le rôle `admin`. Après
connexion, l’application ouvre l’espace d’administration.

## Scénario de démonstration

### 1. Ouvrir l’espace administrateur

1. Aller sur **Connexion** (`/Login`) et saisir les identifiants du compte
   administrateur de test.
2. Vérifier que l’application ouvre **Ma commune**.

**Résultat attendu :** le compte administrateur accède à son espace; un compte
sans le rôle requis ne peut pas ouvrir les écrans d’administration.

### 2. Examiner les signalements de la commune

1. Présenter les informations communales et les indicateurs par catégorie.
2. Sur la carte, ouvrir un marqueur pour consulter un signalement géolocalisé.
3. Dans la liste, parcourir les pages avec les contrôles de pagination.
4. Ouvrir **Voir le détail** sur un signalement.

**Résultat attendu :** les détails correspondent au signalement choisi. La
carte n’affiche que les signalements disposant de coordonnées GPS.

### 3. Attribuer le rôle d’agent

1. Ouvrir **Nommer un agent**.
2. Repérer l’utilisateur de test, choisir `agent_municipale` et cliquer sur
   **Confirmer**.
3. Vérifier le message de succès. En cas de besoin, parcourir les pages de la
   liste.

**Résultat attendu :** le rôle affiché est mis à jour. Pour vérifier le nouvel
accès, ouvrir une autre session de navigateur et se connecter avec le compte
de l’utilisateur concerné.

### 4. Affecter un signalement

1. Ouvrir **Assigner un signalement**.
2. Sur la ligne de l’agent de test, sélectionner un signalement.
3. Confirmer l’affectation et vérifier le retour de l’application.

**Résultat attendu :** un message confirme l’affectation. Si l’opération échoue,
le message d’erreur est affiché.

### 5. Vérifier les affectations et trier la liste

1. Ouvrir **Agents et signalements**.
2. Repérer l’agent et le signalement affecté.
3. Changer le tri entre **Ordre d’affectation**, **Plus de votes** et **Moins de
   votes**.
4. Ouvrir le détail du signalement.

**Résultat attendu :** l’affectation est visible sous le bon agent. Le tri par
votes est disponible lorsque les nombres de votes sont chargés.

### 6. Mettre à jour le statut

1. Revenir à **Ma commune**, puis ouvrir le détail du signalement de test.
2. Choisir **Modifier le statut**.
3. Sélectionner **En cours**, puis enregistrer.
4. Recommencer éventuellement avec **Rejeté** sans motif pour tester la
   validation, puis avec un motif de test pour vérifier l’enregistrement.

**Résultat attendu :** le statut est enregistré et visible dans le détail.
L’enregistrement d’un refus ou d’un rejet sans motif est empêché.

## Vérifications complémentaires

- Vérifier les états de chargement, les erreurs API et les états sans données.
- Tester les pages sur un écran large et un écran mobile.
- Ne pas utiliser de données personnelles réelles dans les comptes ou
  signalements de démonstration.
