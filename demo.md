# Démo client — Allô Mairie

Ce scénario permet de présenter et de tester les parcours visibles par un
citoyen : découverte des signalements, création d’un compte, dépôt d’un
signalement et participation par les votes. Il ne couvre pas les espaces
réservés aux équipes municipales.

## Préparer la démonstration

- Démarrer le backend de l’application et vérifier qu’il répond à
  `http://localhost:5500`.
- À la racine du frontend, lancer `npm run dev`, puis ouvrir l’adresse indiquée
  par Vite dans le navigateur.
- Vérifier que le backend contient au moins une commune et une catégorie, afin
  que les listes de choix des formulaires puissent se charger.
- Préparer une adresse e-mail de test non utilisée, un numéro de téléphone de
  test et une petite photo JPEG, PNG ou WebP (moins de 50 Mo). Aucune donnée ni
  aucun compte de démonstration n’est préconfiguré dans ce dépôt.

## Parcours de démonstration

### 1. Découvrir l’application sans compte

1. Sur la page d’accueil, présenter la carte, les indicateurs et les derniers
   signalements disponibles.
2. Cliquer sur **En savoir plus** pour présenter le guide public, les
   fonctionnalités et les conditions d’accès.
3. Ouvrir **Signalements**. Filtrer la liste par commune, catégorie ou statut,
   puis réinitialiser les filtres.
4. Ouvrir un signalement et vérifier que sa description, son lieu, sa catégorie
   et son statut sont consultables.

**Résultat attendu :** la navigation, la consultation et les filtres publics
fonctionnent sans connexion. Si la base est vide, la page affiche un état vide
plutôt que des exemples préfabriqués.

### 2. Créer un compte citoyen

1. Cliquer sur **Créer un compte**.
2. Renseigner le nom, le prénom, l’adresse e-mail, le téléphone, la commune et
   un mot de passe d’au moins 8 caractères.
3. Envoyer le formulaire, puis se connecter avec le compte créé.

**Résultat attendu :** l’inscription est acceptée si les informations sont
valides; après connexion, le site ouvre l’espace correspondant au compte.

### 3. Déposer un signalement

1. Depuis l’espace connecté, choisir **Créer un signalement**.
2. Sélectionner la catégorie et la commune, puis renseigner le lieu et une
   description claire (de 4 à 600 caractères).
3. Joindre au moins une photo valide. Une deuxième photo et une vidéo sont
   facultatives.
4. Si le navigateur demande l’accès à la localisation, autoriser ou refuser
   selon le test; vérifier que le formulaire reste utilisable.
5. Envoyer le formulaire et consulter le retour affiché par l’application.

**Résultat attendu :** le formulaire confirme l’envoi réussi. Sans photo, avec
des informations obligatoires manquantes ou avec un fichier non accepté, le
formulaire indique ce qu’il faut corriger. Les photos acceptées sont JPEG, PNG
ou WebP; les vidéos acceptées sont MP4, MOV ou WebM. Chaque fichier est limité
à 50 Mo.

### 4. Vérifier le suivi personnel

1. Ouvrir **Mes signalements**.
2. Repérer le signalement créé, ouvrir son détail et vérifier ses informations
   et son statut.

**Résultat attendu :** le signalement créé apparaît dans la liste associée au
compte connecté.

### 5. Voter et consulter ses votes

1. Depuis **Tous les signalements**, ouvrir un signalement qui n’appartient pas
   au compte connecté.
2. Utiliser le bouton **Vote**.
3. Ouvrir **Mes votes** et vérifier que le signalement figure dans la liste des
   votes.
4. Essayer de voter sur son propre signalement.

**Résultat attendu :** le vote sur un autre signalement est enregistré et
consultable dans **Mes votes**. Le vote sur son propre signalement est
désactivé. La liste propose également un onglet pour les signalements jugés
abusifs.

### 6. Vérifier les accès publics après déconnexion

1. Fermer la session depuis le menu du profil.
2. Revenir à l’accueil, puis consulter **Signalements** et **En savoir plus**.

**Résultat attendu :** les pages publiques restent consultables. Les actions
personnelles nécessitent une connexion.

## Vérifications d’interface

- Refaire la navigation sur un écran large et sur un écran mobile; vérifier le
  menu compact et l’absence de débordement horizontal.
- Vérifier que les messages de chargement, de succès, d’erreur et les états
  vides restent lisibles.
- Vérifier qu’aucun mot de passe ni donnée personnelle de test n’est affiché
  dans la démonstration publique.

## Résumé des accès

| Fonction | Connexion requise |
| --- | --- |
| Accueil, carte et indicateurs | Non |
| Liste publique, filtres et détails | Non |
| Page **En savoir plus** | Non |
| Inscription et connexion | Oui pour les fonctions personnelles |
| Création et suivi de ses signalements | Oui |
| Votes et liste **Mes votes** | Oui |
