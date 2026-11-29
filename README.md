# L'Établi — formations

Site des formations de Jospin : chaque notion se construit pièce par pièce, avec des animations interactives.

## Ajouter une formation

1. Créer `formations/<id>/` avec `formation.json`, `parties/*.html` et, si besoin, `animations.js`.
2. Dans `catalogue.json`, passer l'entrée de la formation à `"statut": "disponible"`.

Une animation se place dans le texte avec `<figure class="anim" data-anim="nom"></figure>` et se déclare avec `Kit.define('nom', …)`.
