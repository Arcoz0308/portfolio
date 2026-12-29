## Présentation

Arcscord est un de mes plus grands projets open source. Je le développe depuis plus de 2 ans, principalement pour mes propres projets, mais je l'ai rendu open source pour que tout le monde puisse en profiter s'il le souhaite.

Pour mes projets de bots Discord, je recommençais souvent avec la même base, donc j'ai décidé de créer ma propre librairie pour ne plus avoir à la refaire à chaque fois. Assez rapidement, j'ai fait évoluer le projet pour mieux profiter de TypeScript, en typant à fond et en le transformant progressivement en framework.

L'objectif est alors devenu de penser le code d'un bot Discord non pas par rapport à l'API Discord, mais par rapport aux fonctionnalités de TypeScript. Le typage final rend les commandes Discord typées d'une façon proche de Zod, avec des contrôles de type gérés par Arcscord.

![Exemple de code pour une commande /say](/images/projects/arcscord/say-command.png)
> Ici, `ctx.options.text` est directement typé en `string`.

J'ai étendu le typage des commandes à chaque type d'argument supporté par les commandes d'application de Discord, avec même les commandes de contexte disponibles dans le même code. À cela, j'ai intégré un gestionnaire de commandes pour facilement les déployer sur Discord et les enregistrer dans le cache, pour que le framework gère lui-même les interactions envoyées par les utilisateurs Discord.

Avec ce projet, j'ai pu améliorer la gestion des erreurs en m'inspirant du langage Go, faciliter la localisation des projets Discord et éviter les contrôles de type TypeScript répétitifs avec Discord.js (par exemple, devoir préciser à nouveau qu'un argument n'est pas facultatif, ou l'absence de typage des choices disponibles).

Ce projet utilise Discord.js pour l'API de Discord, pnpm pour un monorepo avec workspaces et Docusaurus avec TypeDoc pour la documentation.

J'utilise ce projet pour mon bot AutoThreads, ce qui m'a permis de corriger certains bugs et de rendre certaines fonctions plus utiles.

## Liste des fonctionnalités

En plus des commandes typées, j'ai décidé d'ajouter plus de fonctionnalités afin de créer un framework complet, que je vais présenter ci-dessous :

### Composants d'interaction Discord améliorés

J'ai ajouté une possibilité de gérer facilement les boutons et les autres composants pour qu'ils soient disponibles même après un redémarrage. Pour cela, je me suis basé sur une route, qui peut être dynamique et typée si des variables sont nécessaires dans le `custom_id`. Ensuite, il suffit de charger le composant dans le framework, qui s'occupe d'exécuter le bon.

![Exemple de code pour un bouton de fermeture de ticket](/images/projects/arcscord/close-button.png)

### Middleware

Pour éviter la duplication de code, j'ai directement intégré un système de middlewares typés, disponible pour les commandes et les composants. Ils peuvent rejeter une interaction ou ajouter du contexte à la commande. Le tout est correctement typé pour que les informations fournies par le middleware n'aient plus besoin d'être recontrôlées derrière, dans la commande ou le composant.

![Exemple de code pour un middleware de ticket](/images/projects/arcscord/middleware.png)
> Ici, `ctx.additional.ticket` est typé et toujours présent : sans ticket, la commande ne s'exécute pas.

### Localisation

Les interactions de Discord ont été conçues pour supporter les locales, donc j'ai intégré des fonctions de localisation dans le framework. En v1.3.0, j'ai décidé de les rendre plus personnalisables pour ne plus exiger de passer par i18next.

### Événements

J'ai également ajouté un handler pour les événements, qui supporte nativement l'event emitter de Discord.js. D'autres sources peuvent être ajoutées tout en gardant le typage.

### Erreurs et Diagnostics Channel

Pour une meilleure gestion des erreurs et du suivi, j'ai intégré deux fonctionnalités :

- La possibilité de gérer facilement ce qui se passe quand une interaction ou un événement plante.
- La mise à disposition d'un [diagnostics channel](https://nodejs.org/api/diagnostics_channel.html) s'il faut récupérer des infos sans les modifier ou mesurer des performances.

## Packages annexes

Pour améliorer le framework, j'ai créé plusieurs packages annexes, développés autour du framework mais qui peuvent être utiles dans d'autres projets !

### @arcscord/error

Ce package est la base de la gestion des erreurs dans Arcscord. Il s'inspire de Go afin de typer, si possible, les erreurs.

J'ai rapidement changé l'ordre des arguments pour mettre l'erreur avant la donnée, pour correspondre à l'idée de l'ajout d'un `try` (précédemment un `?=`) à JavaScript, proposée par [Arthur Fiorette](https://github.com/arthurfiorette/proposal-try-operator#why-not-data-first).

Une démonstration de mon implémentation, proche de son ancien `?=` :

![Exemple de gestion d'erreur ressemblant à Go en TypeScript](/images/projects/arcscord/error.png)

### @arcscord/webhooks

Discord permet d'envoyer un webhook quand le bot est ajouté à un serveur ou à un compte utilisateur, donc j'ai fait ce package pour gérer ces événements qui ne passent pas par le gateway. Il permet par exemple d'envoyer directement un message privé à la personne qui a ajouté le bot. J'ai également inclus un support pour l'ajouter aux handlers du framework !

### @arcscord/components

Avec la sortie des components v2 sur Discord, les possibilités de personnalisation des messages se sont fortement améliorées, mais je trouvais que les builders de Discord.js étaient trop lourds en termes de lisibilité et de lignes de code. J'ai donc créé ce package, qui permet de construire facilement un message avec des fonctions plutôt que des builders. Le package peut être utilisé directement dans Arcscord ou sur un projet Discord.js.

Une démonstration du code avec Arcscord :

![Exemple de code d'un panel de ticket en components v2](/images/projects/arcscord/panel-message.png)

### create-arcscord-bot

Ce package est là pour mettre en place facilement la base d'un projet, avec la structure que je suggère.

C'est ce qui reste d'un ancien CLI que j'ai décidé de supprimer : je le trouvais moins pertinent et trop restrictif avec le développement de l'intelligence artificielle. J'en étais malgré tout assez fier, car il m'a appris à modifier proprement des fichiers de code avec Babel.
