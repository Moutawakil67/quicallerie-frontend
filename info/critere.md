Objectif : CRUD propre, lisible et prêt pour la production.

✅ CRUD – Critères essentiels

Lecture (GET)

    Loader visible

    Message d’erreur si échec

    Liste affichée correctement

    Message “Aucun élément” si vide

Création / Modification (POST / PUT)

    Formulaire validé côté frontend

    Bouton désactivé pendant l’appel

    Loader visible

    Message de succès

    Rafraîchissement automatique de la liste

    Erreurs backend affichées

Suppression (DELETE)

    Confirmation obligatoire

    Loader pendant la requête

    Suppression immédiate en cas de succès

    Message d’erreur clair en cas d’échec

Technique

    Aucun appel API direct dans l’UI

    API isolée dans un service

    États gérés proprement

    Code simple, lisible, sans sur-ingénierie