# nrdev — Portfólio de Nicolas Renz

Portfólio pessoal de engenharia de software: produtos em produção, ferramentas open source e jogos de navegador. Interface editorial em dark mode, com preloader, scroll suave, animações e seis projetos públicos.

## Destaques

- Seis projetos públicos: Eclipse: Terminal 13, Ringue Zero, Runic, Zenithly, Smart Food e Farmake Sync.
- Cards com tilt 3D, glow reativo e frames visuais por projeto.
- Menu mobile acessível, navegação por teclado e suporte a `prefers-reduced-motion`.
- SEO com Open Graph, Twitter Cards e JSON-LD.
- Estatísticas do GitHub carregadas em tempo real, com fallback local.

## Rodar

```bash
npm start
# ou
node server.mjs
```

Abre em `http://localhost:3000`. Sem build: HTML, CSS e JavaScript puros. GSAP e Lenis vêm por CDN.

## Estrutura

```text
portfolio/
├── index.html      # conteúdo, SEO e estrutura
├── css/style.css   # tema, layout, animações e responsivo
├── js/main.js      # preloader, animações, menu, tilt e WebGL
├── server.mjs      # servidor estático Node sem dependências
└── package.json
```

## Deploy

Publicado no GitHub Pages em `https://diottodev.github.io/nrdev/`.

- Branch: `main`
- Diretório: `/`
- Build: nenhum

## Conteúdo

- **Experiência**: Cogna Educação, Bertic e produtos independentes nrdev.
- **Projetos**: links de código e site apontam para os repositórios públicos e deploys ativos.
- **Contato**: `nicodiottodev@gmail.com`, GitHub e LinkedIn.
