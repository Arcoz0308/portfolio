## Présentation

Arcscord est un de mes plus grands projets open source. L'objectif initial est de penser le code d'un bot Discord non pas par rapport à l'API Discord, mais par rapport aux fonctionnalités de TypeScript.

Ce projet utilise Discord.js pour l'API de Discord, pnpm pour un monorepo avec workspaces et Docusaurus avec TypeDoc pour la documentation.

Une des premières fonctionnalités que j'ai recherchées, c'est de rendre les arguments des commandes typés, avec le contrôle côté framework, et que le code final soit utilisable presque comme s'il était inspiré de Zod.

![](/images/projects/arcscord/say-command.png)
> Ici, `ctx.options.text` est directement typé en `string`.

J'ai étendu le typage des commandes à chaque type d'argument supporté par les commandes d'application de Discord, avec même les commandes de contexte disponibles dans le même code. À cela, j'ai intégré un gestionnaire de commandes pour facilement les déployer sur Discord et les enregistrer dans le cache, pour que le framework gère lui-même les interactions envoyées par les utilisateurs Discord.

## Liste des fonctionnalités

En plus des commandes typées, j'ai décidé d'ajouter plus de fonctionnalités afin de créer un framework complet, que je vais présenter ci-dessous :

### Composants d'interaction Discord améliorés

J'ai ajouté une possibilité de gérer facilement les boutons et les autres composants pour qu'ils soient disponibles même après un redémarrage. Pour cela, je me suis basé sur une route, qui peut être dynamique et typée si des variables sont nécessaires dans le `custom_id`. Ensuite, il suffit de charger le composant dans le framework, qui s'occupe d'exécuter le bon.

![](/images/projects/arcscord/close-button.png)

### Middleware

Pour éviter la duplication de code, j'ai directement intégré un système de middlewares typés, disponible pour les commandes et les composants. Ils peuvent rejeter une interaction ou ajouter du contexte à la commande. Le tout est correctement typé pour que les informations fournies par le middleware n'aient plus besoin d'être recontrôlées derrière, dans la commande ou le composant.

### Localisation

Les interactions de Discord ont été conçues pour supporter les locales, donc j'ai intégré des fonctions de localisation dans le framework. Initialement, c'était avec i18next directement intégré dans le framework, mais en v1.3.0, j'ai décidé de le rendre obsolète et d'ajouter des adaptateurs à la place, ce qui permet d'avoir plus de choix sur l'outil de localisation (adaptateurs pour i18next et Paraglide JS disponibles, mais il accepte tout adaptateur).

Le système de localisation permet d'avoir facilement les locales typées dans son code, où la locale est détectée depuis le contexte d'interaction. Dans la déclaration des commandes, le framework importe automatiquement toutes les traductions disponibles.

### Événements

J'ai également ajouté un handler pour les événements, pour ne pas devoir gérer l'event emitter de Discord.js. Le handler supporte également d'autres sources d'événements si on veut les regrouper dans le même handler. Pour les événements Discord, il y a également un contrôle des intents du bot pour aider au débogage !

### Erreurs et Diagnostics Channel

Pour une meilleure gestion des erreurs et du suivi, j'ai intégré deux fonctionnalités :

- La possibilité de gérer facilement ce qui se passe quand une interaction ou un événement plante.
- La mise à disposition d'un [diagnostics channel](https://nodejs.org/api/diagnostics_channel.html) s'il faut récupérer des infos sans les modifier ou mesurer des performances.

## Packages annexes

Pour améliorer le framework, j'ai développé plusieurs packages annexes, utilisés par le framework mais qui peuvent être utiles dans d'autres projets !

### @arcscord/error

Ce package est la base de la gestion des erreurs dans Arcscord. Il s'inspire de Go afin de typer, si possible, les erreurs.

J'ai rapidement changé l'ordre des arguments pour mettre l'erreur avant la donnée, pour correspondre à l'idée de l'ajout d'un `try` (précédemment un `?=`) à JavaScript, proposée par [Arthur Fiorette](https://github.com/arthurfiorette/proposal-try-operator#why-not-data-first).

Une démonstration de mon implémentation, proche de son ancien `?=` :

![](/images/projects/arcscord/error.png)

### @arcscord/webhooks

Discord permet d'envoyer un webhook quand le bot est ajouté ou retiré d'un serveur / utilisateur, donc j'ai fait ce package pour gérer ces événements qui ne passent pas par le gateway. Il permet par exemple d'envoyer directement un message privé à la personne qui a ajouté le bot. J'ai également inclus un support pour l'ajouter aux handlers du framework !

### @arcscord/components

Avec la sortie des components v2 sur Discord, les possibilités de personnalisation des messages se sont fortement améliorées, mais je trouvais que les builders de Discord.js étaient trop lourds en termes de lisibilité et de lignes de code. J'ai donc créé ce package, qui permet de construire facilement un message avec des fonctions plutôt que des builders. Le package peut être utilisé directement dans Arcscord ou sur un projet Discord.js.

Une démonstration du code avec Arcscord :

![](/images/projects/arcscord/panel-message.png)
