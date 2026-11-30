# Painel de jogadores — The Isle

Painel demonstrativo para jogadores, com autenticação Steam OpenID no backend.

## Requisitos
- Node.js 18+
- Uma chave Steam Web API (servidor somente): https://steamcommunity.com/dev/apikey
- URL pública HTTPS para uso real (em produção)

## Rodar localmente
1. Instale Node.js.
2. Copie `.env.example` para `.env`.
3. Preencha `SESSION_SECRET`, `STEAM_API_KEY` e `STEAM_RETURN_URL`.
   Para teste local, use `http://localhost:3000/auth/steam/return` como retorno.
4. No terminal dentro desta pasta: `npm install`
5. Execute: `npm start`
6. Abra http://localhost:3000

## Configurar Steam OpenID
Configure o domínio e a URL de retorno exatamente como usados no site. Em produção, use HTTPS e configure:
`STEAM_RETURN_URL=https://SEU-DOMINIO/auth/steam/return`
O `realm` é derivado automaticamente do domínio dessa URL.

## Importante: integração com The Isle
Este projeto autentica o jogador e obtém o SteamID64 verificado. Ele ainda NÃO lê automaticamente os dados do jogo.
Para o servidor reconhecer jogadores dentro do painel, conecte o backend a uma fonte confiável do servidor (por exemplo, sistema de logs/admin/API disponibilizada pela hospedagem) e salve os dados numa base usando `steamId` como chave. O endpoint `/api/player/:steamId` está marcado como não implementado.
Não aceite SteamID enviado livremente pelo navegador como prova de identidade.
Não publique `.env`, sua Steam API key ou `SESSION_SECRET`.
Para produção, configure armazenamento de sessão persistente, proteção contra abuso, HTTPS e banco de dados.
