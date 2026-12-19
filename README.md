# K'bau Burguer — site oficial

Site one-page premium da K'bau Burguer (Gravataí/RS): burger 3D que se abre com o scroll, cardápio com filtros, sacola completa e pedido finalizado no WhatsApp.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Lenis · Framer Motion · React Three Fiber (Three.js) · Zustand

## Rodar no computador

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção
```

## Painel do dono (/admin)

Acesse **seusite.com.br/admin**, entre com a senha e edite tudo sem mexer em código:

| Aba | O que dá para mudar |
|---|---|
| Cardápio | Criar, duplicar, excluir, reordenar e esconder itens; nome, preço, descrição, selo, foto, ponto da carne, adicionais aceitos, destaque no carrossel e a ilustração do burger (monta camada por camada com prévia). Também as categorias |
| Adicionais | Bacon extra, cheddar etc. com preço |
| Marca e logo | Nome, logo (envio de imagem), slogan, frase da marca, cores do site, Instagram, iFood, domínio |
| Endereço e entrega | WhatsApp dos pedidos, endereço, Google Maps, taxa de entrega, bairros, formas de pagamento |
| Horários | Abre/fecha de cada dia ou "Fechado" (passa da meia-noite sem problema) |
| Promoção | Faixa do topo, texto, dias da semana e mensagem dos outros dias |
| Textos do site | Todos os títulos e textos de cada seção |
| Seções e fotos | Camadas do burger 3D, passos do processo, números, depoimentos reais e fotos do Instagram |
| Backup | Baixar cópia de tudo, restaurar ou voltar ao conteúdo original |

Clique em **Salvar alterações** (ou Ctrl+S) e o site atualiza na hora. Fotos são reduzidas automaticamente antes do envio.

Também há um link discreto "Área do dono" no rodapé.

### Senha e onde os dados ficam

Copie `.env.example` para `.env.local` (ou configure na Vercel em *Settings → Environment Variables*):

| Variável | Para quê |
|---|---|
| `ADMIN_PASSWORD` | **Obrigatória em produção.** Senha do painel. Em desenvolvimento local, sem ela a senha é `kbau` |
| `ADMIN_SECRET` | Opcional. Chave para assinar a sessão (padrão: a própria senha). Trocar desloga todo mundo |
| `BLOB_READ_WRITE_TOKEN` | **Necessária na Vercel.** Liga o armazenamento Vercel Blob, onde ficam o conteúdo e as fotos |

- **Na Vercel:** em *Storage → Create → Blob*, conecte ao projeto. A Vercel cria `BLOB_READ_WRITE_TOKEN` sozinha. Sem isso o painel não consegue salvar (o disco da Vercel é só leitura).
- **Servidor próprio/VPS (`npm run build && npm start`):** sem token, tudo fica em `./data/content.json` (com `content.backup.json` da versão anterior) e as fotos em `./data/uploads`. Faça backup dessa pasta.

Segurança: sessão em cookie `httpOnly` assinado por 7 dias, bloqueio de pedidos vindos de outros sites, só imagens JPG/PNG/WebP/GIF/AVIF de até 5 MB, e `/admin` fora do Google (robots).

### Conteúdo inicial

`src/data/site.ts` tem o conteúdo padrão, usado até a primeira gravação pelo painel. Itens marcados com `// CONFIRMAR` são exemplos (preços, iFood, taxa, domínio).

## Como funciona o pedido

O cliente monta a sacola (ponto da carne, adicionais, observações), escolhe entrega ou retirada, preenche nome, endereço e pagamento, e o botão **Finalizar no WhatsApp** abre a conversa com a mensagem pronta: itens, adicionais, valores, taxa, total, endereço e forma de pagamento.

## Publicar na Vercel

1. Suba a pasta para um repositório no GitHub.
2. Em vercel.com → *Add New Project* → importe o repositório.
3. Em *Settings → Environment Variables*, crie `ADMIN_PASSWORD` com uma senha forte.
4. Em *Storage*, crie um **Blob** e conecte ao projeto (cria `BLOB_READ_WRITE_TOKEN`).
5. *Deploy*. Depois, em *Settings → Domains*, conecte o domínio e ajuste "Endereço do site" no painel (aba Marca e logo).

## SEO e acessibilidade incluídos

- Metadata, Open Graph com imagem gerada automaticamente, `sitemap.xml` e `robots.txt`
- schema.org `Restaurant` com endereço, horários e `Menu` com todos os itens e preços
- Foco em "hamburgueria artesanal em Gravataí"
- Navegação por teclado, foco visível, modais com trava de foco e Esc, `prefers-reduced-motion` desliga animações e o 3D anima menos
- Status "Aberto agora / Fechado" calculado no fuso de Brasília, independente de onde o visitante está
- O 3D carrega sob demanda e cai para ilustração vetorial quando o aparelho não suporta WebGL

## Estrutura

```
src/
  app/            layout (SEO, fontes, schema.org), página, sitemap, robots, imagem OG
  components/
    App.tsx       monta a página
    Hero.tsx      hero com burger 3D e ingredientes no scroll
    Burger3D.tsx  burger 3D procedural (Three.js) e brasas
    BurgerArt.tsx ilustrações vetoriais dos burgers (geradas a partir das camadas)
    Menu.tsx      cardápio, modal de produto e sacola com checkout no WhatsApp
    Sections.tsx  manifesto, assinaturas, processo, números, Instagram, localização, CTA, rodapé
    Chrome.tsx    preloader, navegação, banner, status aberto/fechado, botões flutuantes
    Motion.tsx    scroll suave (Lenis), GSAP e cursor customizado
  app/admin       painel do dono; app/api: login, salvar conteúdo, envio de fotos
  components/admin  telas do painel
  data/site.ts    conteúdo padrão e tipos
  lib/store.ts    onde o conteúdo é salvo (arquivo local ou Vercel Blob)
  lib/auth.ts     senha e sessão do painel
  lib/            carrinho, horários, formatação
```
