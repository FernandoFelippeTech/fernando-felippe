# Portfólio — Fernando Felippe

Portfólio estático de Fernando Felippe, desenvolvedor de software com foco em Engenharia de Inteligência Artificial. A página apresenta suas áreas de estudo, competências técnicas e canais de contato em uma experiência responsiva e acessível.

## Stack

O projeto não possui dependências de produção nem etapa de build:

- HTML5 semântico;
- CSS modular e responsivo;
- JavaScript com ES modules;
- Canvas 2D para o plano de fundo técnico;
- SVG para a marca;
- `node:test` para verificações automatizadas.

## Estrutura

```text
.
├── index.html                    # Conteúdo e estrutura da página
├── css/                          # Base, componentes, seções, movimento e responsividade
├── js/                           # Navegação, animações, carrossel e demonstrações
├── images/                       # Foto, monograma e capturas dos projetos
├── docs/                         # Decisões de design e currículo em PDF
├── scripts/check-local-links.mjs # Validador de arquivos e âncoras locais
├── tests/portfolio.test.mjs      # Contrato automatizado do portfólio
└── package.json                  # Comandos de teste e validação
```

## Executar localmente

Na raiz do projeto:

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`. Um servidor HTTP é recomendado porque o JavaScript usa ES modules.

## Validar

```bash
npm test
npm run validate
```

No Windows com política restritiva do PowerShell, use `npm.cmd test` e `npm.cmd run validate`.

## Cadastrar projetos e demonstrações

Na seção `#projects` de `index.html`, adicione um `article.project-card` com ID único, título em `h3`, descrição, tecnologias, link e uma `figure.project-preview`. A primeira imagem da figura é a captura de capa. Para incluir o projeto no carrossel, coloque uma descrição de 8 a 15 palavras em `data-featured` no artigo. O carrossel reaproveita o título, a capa e o ID desse artigo.

Para acrescentar uma demonstração, inclua uma lista oculta na figura. Cada item contém uma captura real e o nome da etapa. Padronize capa e capturas em 1280 × 760 ou na mesma proporção, com a interface legível. Prefira WebP e dados públicos ou de um ambiente isolado de demonstração.

```html
<ol hidden data-demo-scenes data-opening="Visão geral">
  <li data-image="images/demos/projeto-modulo.webp">Nome do módulo</li>
  <li data-image="images/demos/projeto-resultado.webp">Nome da etapa final</li>
</ol>
```

A capa inicia a sequência e cada etapa fica visível por 3,2 segundos. Duas ou três capturas extras dão cerca de 10 a 13 segundos. As imagens adicionais carregam ao ativar a primeira demonstração de cada projeto. Sem lista ou com falha em todas as imagens extras, a capa continua disponível.

Para conferir, passe o mouse pelo cartão do projeto ou toque na captura. Pelo teclado, use Tab para focar a captura e Enter ou Espaço para iniciar. Teste a rolagem para fora do cartão e a preferência de movimento reduzido, que desativa a rotação automática, o início por hover e as transições das demonstrações.

## Idiomas

O português é o idioma de origem e fica no `index.html`. A versão em inglês está em `js/i18n.js`: cada texto traduzível recebe `data-i18n` (texto), `data-i18n-html` (texto com `<br>`, `<strong>` ou `<span>`) ou `data-i18n-attr="atributo:chave"`, e a chave correspondente precisa existir no dicionário `en` (o teste `tests/i18n.test.mjs` confere). O idioma vem de `?lang=en`, da escolha salva no navegador ou, na primeira visita, do idioma do navegador. Trocar o idioma recarrega a página na mesma posição, sem repetir a abertura.

Ao cadastrar um projeto, liste em `data-skills` (separado por `|`) as competências da seção `#skills` usadas nele. Só essas viram links para o projeto.

## Currículo

“Visualizar CV” abre a prévia do currículo. Dentro da janela, “Baixar CV” baixa o [PDF original](docs/Fernando-Felippe-CV.pdf). Ao atualizar o PDF, gere novamente a [prévia vetorial](docs/Fernando-Felippe-CV.svg) a partir da mesma página. Use os primeiros 12 caracteres do SHA-256 do novo PDF no parâmetro `v` dos quatro endereços do currículo em `index.html` para que o navegador carregue a revisão publicada.

## Fontes, busca e página 404

As fontes Space Grotesk e IBM Plex Mono ficam em `fonts/` (licença SIL OFL, arquivos `OFL-*.txt`) e são declaradas no início de `css/base.css`; a página não faz requisições ao Google Fonts. O `<head>` traz dados estruturados do tipo `Person`, e `sitemap.xml` lista as versões em português e inglês. Não há `robots.txt`: em um site de projeto do GitHub Pages ele não ficaria na raiz do domínio e seria ignorado.

`googlee60fd6732ac0e148.html` e a tag `google-site-verification` no `<head>` comprovam ao Google Search Console que o site é do Fernando. Não remova nem altere nenhum dos dois: sem eles, a verificação se perde.

`404.html` é independente do restante do CSS e usa endereços absolutos (`/fernando-felippe/...`), porque o GitHub Pages a serve em qualquer caminho inexistente.

## Publicação

Após editar CSS ou JavaScript, execute `npm run assets:sync` e depois `npm run validate`. O primeiro comando atualiza os endereços dos arquivos alterados e de quem os importa. Assim, quem já visitou o site recebe as animações e os estilos da mesma versão ao carregar o HTML atualizado.

O site é publicado como conteúdo estático pelo GitHub Pages a partir de `main` / raiz. Não existe build ou workflow de deploy no repositório. Todos os caminhos locais são relativos e compatíveis com GitHub Project Pages.
