## Présentation

Arcscord est un de mes plus grand projet opensource, l'objectif initial est de penser le code d'un bot Discord non pas par rapport a l'api discord, mais par rapport aux fonctionnalité typescript.

Ce projet utilise Discord.JS pour l'api avec Discord, PNPM pour un monorepo avec workspace et Docusaurus avec TypeDoc pour la documentation.

Une des premières fonctionnalité que j'ai recherché, c'est de rendre les arguments des commandes typé, avec le contrôle coté framework et que le code final étais disponible presque comme si c'étais inspiré de Zod.

![](/public/images/projects/arcscord/say-command.png)
> ici ctx.options.text est directement typé en string

J'ai étendu le typage des commandes a chaque type d'argument supporté par les commandes d'application de discord, avec même les commandes de contexte disponible dans le même code, a cela j'ai intégré un gestionnaire de commande pour facilement les deployer sur Discord et les enregistrer dans le cache pour que le framework gère lui mêmes les interactions envoyé par les utilisateurs Discord.

## Listes des fonctionnalités

En plus des commandes typé, j'ai décidé d'ajouter plus de fonctionnalité afin de créer un framework complet, que je vais présenté ici dessous :

### Components d'interaction Discord ammélioré

J'ai ajouter une possibilité de gérer facilement les boutons et les autres composants pour qu'il sois disponible même après un redémarrage, avec cela je me suis basé sur une route, qui peut être dynamique et typé si des variables sont nécessaire dans le custom_id, ensuite il suffit de le charger dans le framework et il s'occupe ensuite d'executer le bon component

![](/public/images/projects/arcscord/close-button.png)

### Middleware 

Pour éviter la duplication de code, j'ai directement intégré un système de middleware typé disponible pour les commandes et les components, ils peuvent rejeter une interaction ou ajouter du contexte a la commande, le tout est correctement typé pour que les informations fournis par le middleware n'a plus besoins d'être recontrôler derrière dans la commande ou le component

### Localisation

Les interactions de Discord ont été conçu pour supporter les locales, donc j'ai intégré des fonctions de localisation dans le framework, initialement c'étais avec I18Next directement intégré dans le framework, mais en V1.3.0 j'ai décidé de le rendre obselète, et d'ajouter des adaptateurs a la place, ce qui permet de d'avoir plus de choix sur l'outil de localisation (adaptateur pour I18Next et ParaglideJS disponible mais il accepte tout adaptateur).
Le système de localisation permet de facilement avoir les locales typé dans son code, ou le locale est detecter depuis le contexte d'interaction, et dans la declaration des commandes, le framework importe automatiquement tout les traductions disponible.

### Events

J'ai également ajouté un handler pour les évènements pour ne pas devoir a gérer l'event emiteur de Discord.JS. Le handler supporte également d'autres sources d'évènements si ont veux les regroupé dans le même handler. Pour les events discord, il y a également un contrôle des intents du bot pour aider au débug !

### Erreur et Diagnostic Channel

Pour une meilleur gestion des erreurs et du suivis, j'ai intégré 2 fonctionnalité :

- La possibilité de gérer facilement ce qui se passe quand une interaction ou un évènement plante 
- La mise a disposition d'un [diagnostic channel](https://nodejs.org/api/diagnostics_channel.html) s'il faut récupéré des infos sans les modifiés ou mesurer des performances.


## Packages annexe

Pour amméliorer le framework, j'ai développé plusieurs package annexes utilisé par le framework mais qui peuvent être utile dans d'autres projets !

### @arcscord/error

Ce package est la base de la gestion des erreurs dans Arcscord, qui s'inspire du go afin de typer si possible les erreurs.
J'ai rapidement changer l'ordre des arguments pour mettre l'erreur avant la data, pour correspondre avec l'idée de l'ajout d'un "try" (precedement un ?=) a javascript proposé par [Arthur Fiorette](https://github.com/arthurfiorette/proposal-try-operator#why-not-data-first)

Une démonstration de mon implémentation, proche de son ancien ?= :
![](/public/images/projects/arcscord/error.png)

### @arcscord/webhooks

Discord permet d'envoyer un webhook quand le bot est ajouter ou retirer d'un serveur / utilisateur, donc j'ai fait ce package pour gérer ses évènements qui ne passe pas par le gateway, il permet p.ex. d'envoyer un message privé a la personne qui a ajouté le bot directement. J'ai également inclu un support pour l'ajouter aux handler du framework !

### @arcscord/components

Avec la sortie des components v2 sur Discord, les possibilité de personnalisation des messages se sont fortement amméliorer, mais je trouvais que les builders de Discord.JS sont trop lourd en terme de libilité de et ligne de code, donc pour cela j'ai créer ce package, qui permet de facilement construire un message avec des fonctions plutot que des builders. Le package peut être utilisé directement dans Arcscord ou sur un projet Discord.JS.

Une démonstration du code avec Arcscord :
![](/public/images/projects/arcscord/panel-message.png)
