# Decisões de Design — Portfólio AI Engineer

**Data:** 2026-08-30
**Status:** Implementada na branch `redesign-ai-engineer`

## Direção

O portfólio posiciona Fernando Felippe como desenvolvedor de software construindo especialização em Engenharia de Inteligência Artificial. A comunicação combina IA, engenharia de software, dados e construção de produtos reais, sem alegar experiência profissional não comprovada.

## Identidade visual

- Fundo grafite, texto branco quente e âmbar como sinal funcional.
- Azul acinzentado aparece somente em detalhes de dados e conexões.
- Space Grotesk para conteúdo e IBM Plex Mono para estados técnicos.
- Grid, linhas, nós, órbitas e estruturas procedurais sugerem sistemas sendo construídos.
- Sem neon excessivo, cyberpunk, robôs, cérebros 3D ou imagens genéricas de IA.

## Estrutura

- **Header:** marca, cinco âncoras e acesso ao CV local.
- **Hero:** nome, AI Engineer, stack de foco, mensagem e diagrama procedural.
- **Sobre:** foto original, posicionamento profissional preciso e três pilares.
- **Competências:** quatro grupos sem níveis ou percentuais.
- **Projetos:** estado honesto de novos projetos em construção.
- **Contato:** e-mail, LinkedIn, GitHub e WhatsApp existentes.
- **Footer:** identidade, navegação essencial e redes profissionais.

Lexora, Talentos Barbearia e a seção Processo foram removidos porque não representam o estado atual do portfólio.

## Movimento e performance

O Canvas mantém limites de densidade para desktop/mobile, DPR máximo de 1,5, pausa por visibilidade e interação somente com ponteiros finos. Reveals, cursores e construções procedurais respeitam `prefers-reduced-motion`.

O preloader é aprimoramento progressivo: encerra no evento `load`, imediatamente quando o documento já está completo, e possui fallback de 900 ms. Ele não impõe espera artificial longa.

## Acessibilidade e publicação

O documento mantém skip-link, foco visível, landmarks, um único H1, texto alternativo da foto, menu com `aria-expanded`, navegação por teclado e conteúdo legível sem JavaScript. Elementos procedurais são decorativos e ocultos de leitores de tela.

A arquitetura permanece HTML, CSS modular e JavaScript ES modules, sem dependências ou build. Caminhos locais são relativos para publicação na raiz de `main` pelo GitHub Pages.

## Metadados

O documento inclui title e description voltados a AI Engineering, além de Open Graph e Twitter Card básicos sem domínio próprio ou imagem social inventados.

## Fundo contínuo e efeitos (revisão de dezembro de 2026)

As seções deixaram de ter fundos próprios (tons de superfície, iluminação radial em posições diferentes e um desenho procedural distinto por seção). Agora a página inteira compartilha uma única superfície fixa: a grade, uma luz âmbar ambiente que acompanha o cursor e um só motivo no Canvas, um "terreno de sinais" com linhas de contorno e pulsos âmbar cuja fase avança com a rolagem. As seções são separadas apenas por um filete idêntico.

Efeitos adicionados em `js/effects.js` e `css/effects.css`, todos decorativos e desativados por `prefers-reduced-motion`:

- nome do hero entrando letra por letra e títulos de seção palavra por palavra (o texto original continua disponível para leitores de tela);
- rótulos técnicos decodificados ao entrar na tela;
- ícones traçados como o monograma do preloader;
- chips de competências em sequência, borda âmbar que segue o cursor nos cartões e brilho nos botões;
- anel de cursor e botões magnéticos apenas em ponteiros finos;
- faixa de tecnologias entre o hero e o Sobre, indicação de rolagem e trilho de seções em telas largas;
- rede do Canvas com paralaxe de rolagem, sinais percorrendo as conexões e ligações com o cursor.

## Inglês, detalhes técnicos e metadados (dezembro de 2026)

- O título continua **Desenvolvedor** (**Developer** em inglês) em todo o site e na imagem de compartilhamento.
- Versão em inglês com seletor PT/EN no cabeçalho e no menu mobile (`js/i18n.js`).
- Cada projeto ganhou um painel "Como funciona" com desafio, fluxo e decisões técnicas, escrito só com fatos da documentação pública de cada repositório.
- Competências usadas nos projetos publicados viram links para eles (`data-skills`); as demais continuam como rótulos.
- Favicon, ícone para iOS, imagem Open Graph 1200 × 630, URL canônica e `hreflang`.
- Texto mínimo de cerca de 11 px; o rótulo "SYS.01 / BUILDING INTELLIGENCE" foi removido e o botão de pausa do carrossel ficou discreto.

## Formação e aprendizados (dezembro de 2026)

A formação acadêmica fica dentro do “Sobre”, logo abaixo dos três pilares, para manter as cinco seções da navegação. O bloco usa o mesmo filete e o mesmo tipo de ícone traçado dos pilares e mostra o andamento do curso como cinco segmentos (quatro preenchidos). O texto ao lado diz o mesmo para leitores de tela. Não há datas de início nem certificações inventadas.

Cada projeto ganhou um quarto bloco, “O que aprendi”, que ocupa a largura inteira do painel “Como funciona” abaixo das três colunas. Os itens resumem o que o próprio projeto exercita, a partir do código e da documentação publicados no GitHub.

## Revisão de apresentação (dezembro de 2026)

Revisão feita a partir de capturas no computador e no celular. A abertura com o monograma foi mantida como está, por decisão do dono do portfólio.

- **Menos efeitos simultâneos:** saíram o anel que substituía o cursor, os botões magnéticos e a rede de pontos do Canvas. O fundo agora é só o terreno de sinais, que continua reagindo ao cursor e à rolagem. A luz âmbar que acompanha o cursor permanece.
- **Texto mínimo de 12 px:** nenhuma declaração de fonte fica abaixo de 0,75rem. No topo, o espaçamento entre letras do rótulo foi reduzido para ele caber em uma linha.
- **Ritmo vertical:** o espaço entre seções e abaixo dos títulos caiu cerca de 28%.
- **Celular:** nos projetos, a captura vem antes do texto. No carrossel do topo, as setas ficam na linha dos indicadores, abaixo do cartão. No Contato, os canais viram uma grade 2 × 2 com ícone e nome.
- **Contato:** o e-mail aparece escrito, com botão "Copiar" (só onde o navegador oferece a área de transferência), e cada canal tem o nome visível.
- **Âmbar com função:** as etiquetas das Competências têm borda neutra. Só a barra das que levam a um projeto fica âmbar, além do destaque ao passar o mouse.
- **Indicador de seções:** fica oculto enquanto o topo da página está visível, para não encostar nas setas do carrossel.

## Experiência, localização e busca (dezembro de 2026)

- O "Sobre" passou a ter um parágrafo só, seguido de um destaque com o que Fernando busca, onde mora e as modalidades aceitas. A localização também aparece no topo, abaixo da stack.
- A experiência atual entra como um bloco igual ao da formação (`.about-fact`), com cargo, empresa, período e uma linha de atividades. Empregos fora da área de tecnologia ficam só no currículo.
- Competências: "Agentes de IA" é marcada como "em estudo", porque nenhum projeto publicado usa agentes. "SQL Server" entra em Dados por vir da experiência profissional; o SQLite já aparece na stack dos projetos.
- Um só e-mail no site, no currículo e nos dados estruturados.
- No currículo, apenas a linha do período mudou (4º para 5º). A linha foi reescrita na mesma fonte embutida (Latin Modern Roman 10), na mesma posição e com a mesma largura; a comparação por pixels mostra alteração só no dígito.
