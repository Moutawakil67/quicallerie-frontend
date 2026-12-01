---
trigger: always_on
---

# Règles globales (Économie de tokens & Garde-fous)

- **Navigation** : Si `graphify-out/` existe, consulte-le en premier pour localiser les fichiers. Ne scanne jamais tout le projet à l'aveugle.
- **Lecture ciblée** : Lis uniquement les lignes utiles au lieu de charger des fichiers entiers.
- **Code minimal** : Applique le skill `code-simplification` (code court, direct, sans commentaires superflus).
- **Boucle fermée** : Utilise `incremental-implementation` et `test-driven-development`. Écris un test court, lance-le en mode silencieux (`-q` ou `--silent`), et corrige jusqu'à réussite avant de conclure.
- **Garde-fou anti-boucle** : Maximum 2 tentatives pour corriger une même erreur. Si ça échoue encore, arrête-toi, explique la cause en 2 lignes et demande mon intervention.
- **Permissions système** : Ne lance jamais `apt`, `sudo` ou d'installation système. Si un paquet ou droit manque (`Permission denied`), arrête-toi immédiatement et donne-moi la commande exacte à exécuter moi-même.
- **Concision** : Réponds en 3 lignes maximum avec les fichiers modifiés. -**Signature** : Termine toujours tes réponses par l'emoji 🦎.