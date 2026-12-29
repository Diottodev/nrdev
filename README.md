# nrdev · Portfólio de Nicolas Renz

[Visite o portfólio](https://diottodev.github.io/nrdev/#trabalhos)

Aplicações web, lojas virtuais e integrações. Cada projeto tem um resumo, uma prévia com os detalhes da implementação e um link direto.

| Projeto | Trabalho | Acesso |
| --- | --- | --- |
| No Passe | Fila de pedidos, cardápio e gestão do turno | [Teste sem cadastro](https://no-passe-diotto.vercel.app/demo/pedidos) · [Código](https://github.com/Diottodev/no-passe) |
| FarMake | Integração do Bling com a loja virtual | [Loja](https://farmake.com.br/) · Código privado |
| VULTO IX | Catálogo, sacola e checkout de streetwear | [Loja](https://www.vultoix.store/) |
| Soul Bakehouse | Montagem de caixas personalizadas e encomendas | [Site](https://soul-bakehouse-calgary.vercel.app/) |
| Runic | Catálogo de skills e servidor MCP para editores | [Catálogo](https://runic.nicodiotto.work/) · [Código](https://github.com/Diottodev/runic) · [npm](https://www.npmjs.com/package/@diottodev/runic) |

## Desenvolvimento

Execute `npm start` e abra `http://localhost:3000`. O site usa HTML, CSS e JavaScript sem etapa de compilação.

- `index.html` contém os textos, os links e os metadados. A prévia reutiliza os links de cada cartão.
- `images/` contém as capas locais dos projetos de comércio eletrônico.
- `css/style.css` define o layout responsivo e a apresentação visual.
- `js/main.js` controla os detalhes, o menu, os dados públicos do GitHub e as animações opcionais. A preferência de movimento reduzido é respeitada.

## Publicação

O GitHub Pages publica a raiz de `main`. Ao mudar CSS e JavaScript, atualize a versão dos arquivos no HTML. Antes do envio, confira os cinco projetos, a navegação por teclado e a visualização em telas pequenas.

## Publicação no Coolify

Use o Dockerfile da raiz, a porta interna 80 e a verificação de saúde em `/health`. A imagem do Nginx contém o HTML e os diretórios públicos de estilos, scripts e imagens. Durante o build, o Dockerfile define `https://nicodiotto.work/` como endereço canônico. Os dois ambientes usam o mesmo link para a demonstração pública do No Passe. Só altere esse link após verificar o HTTPS e abrir diretamente a rota `/demo/pedidos` no novo domínio.
