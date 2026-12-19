# Subir o site no Dokploy (VPS)

O projeto já vem com `Dockerfile`, `.dockerignore` e `docker-compose.yml`.

## 1. Coloque o código num repositório Git
Descompacte o zip, crie um repositório (GitHub/GitLab, pode ser privado) e envie
todos os arquivos. Não envie `node_modules`, `.next`, `data` nem `.env`.

## 2. Crie a aplicação no Dokploy
1. **Create Project** → **Create Service** → **Application**.
2. Em **Provider**, conecte o GitHub/GitLab e escolha o repositório e a branch.
3. Em **Build Type**, escolha **Dockerfile** (caminho: `Dockerfile`).

## 3. Variáveis de ambiente (aba Environment)
```
ADMIN_PASSWORD=uma-senha-forte
ADMIN_SECRET=um-texto-aleatorio-longo
```
`ADMIN_PASSWORD` é obrigatória: sem ela o painel /admin fica bloqueado.
Para gerar o `ADMIN_SECRET`: `openssl rand -hex 32`.

## 4. Volume (aba Advanced → Volumes / Mounts) — IMPORTANTE
Tudo que você muda no painel (textos, cardápio, fotos, logo) fica em `/app/data`.
Sem volume, isso se perde a cada novo deploy.
- Tipo: **Volume Mount**
- Volume name: `kbau-data`
- Mount path: `/app/data`

## 5. Domínio (aba Domains)
- Host: seu domínio (ex.: `kbauburguer.com.br`), apontado por um registro **A** para o IP da VPS.
- Container port: **3000**
- HTTPS: ligado, certificado **Let's Encrypt**.

## 6. Deploy
Clique em **Deploy**. O primeiro build leva alguns minutos.
Depois acesse `https://seu-dominio/admin` e entre com a `ADMIN_PASSWORD`.

## Observações
- Se for testar **sem HTTPS** (só pelo IP ou domínio http), adicione `COOKIE_SECURE=0`
  nas variáveis, senão o login do painel não segura a sessão. Remova quando ligar o HTTPS.
- Backup: o painel tem a aba **Backup** para baixar o conteúdo em JSON.
- Alternativa: no Dokploy, tipo **Compose**, usando o `docker-compose.yml` (ele já cria o volume);
  nesse caso configure o domínio para o serviço `kbau`, porta 3000.
