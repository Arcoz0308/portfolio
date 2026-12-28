# Arcoz

Portfolio en français réalisé avec React, TypeScript, Vite et Tailwind CSS. Le mode Discord présente les projets dans un serveur de démonstration avec `@arcscord/discord-ui`.

## Lancer en local

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm build` génère le site statique dans `dist/`, avec une page HTML pré-rendue par projet (`dist/projets/<id>/index.html`).

Le contenu de chaque page projet se trouve dans `src/projects/<id>.md` ; le nom, les technologies et les liens viennent de `src/content.ts`.

## Licence

Le code source est sous [licence MIT](LICENSE). La photo de profil et les logos dans `public/images/` sont exclus de cette licence et restent soumis aux droits de leurs titulaires respectifs.

Les icônes de `src/Icons.tsx` viennent de [Stratis UI Icons](https://www.figma.com/community/file/1177180791780461401/stratis-ui-icons-1000-free-figma-icons) de mont gomery, sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (couleurs et traits adaptés). Le logo GitHub appartient à GitHub. La police [Sansation](https://fonts.google.com/specimen/Sansation) est sous licence OFL 1.1.
