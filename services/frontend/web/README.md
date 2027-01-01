# Gluco Log Web

Painel em português para consultar as medições do Gluco.

- **Hoje** mostra a última medição, a trilha das refeições e as notas do dia. Use **Anotar glicemia** para registrar uma medição.
- **Histórico** permite consultar por mês, período ou dia. Selecione uma data para ver as medições e notas.
- **Métricas** compara as médias diárias de 7, 14 ou 30 dias e as medições antes e depois das refeições.
- **Perfil** exibe o e-mail da conta. O nome e o avatar são exibidos em modo de leitura e preservam as preferências locais anteriores.

## Desenvolvimento local

Com o PostgreSQL e a API Gluco rodando, execute a partir da raiz do repositório:

```sh
cd services/frontend/web
bun install --frozen-lockfile
bun run dev
```

Abra <http://localhost:5173> para ver a página inicial pública. O diário autenticado consulta `/api/v1/glico/` e o Vite encaminha o pedido para `http://localhost:8080/v1/glico/`.

A página de login está em <http://localhost:5173/login>. Depois de entrar, o diário abre em `/diary`. As telas podem ser abertas diretamente em `/diary/history`, `/diary/metrics` e `/diary/profile`. O endereço antigo `/diary/profile/edit` redireciona para o perfil. Para encerrar a sessão, abra **Perfil** e clique em **Sair da conta**.

Para usar um backend em outro endereço, configure `GLUCO_API_TARGET` no arquivo `.env.local` deste diretório. O frontend usa o prefixo `/api`.

```dotenv
GLUCO_API_TARGET=http://localhost:8081
```

Em um servidor de produção, encaminhe `/api/*` para o backend, removendo o prefixo `/api`. Sirva `index.html` para as rotas do frontend, incluindo os acessos diretos em `/diary/*`.

```sh
bun run lint
bun run build
```

## Estrutura do código

- `src/domain` contém os modelos de glicemia e as regras de classificação, estatística e tendência.
- `src/application` contém os casos de uso e os contratos para leituras, conta e preferências.
- `src/infrastructure` implementa os contratos com HTTP e armazenamento no navegador.
- `src/presentation` contém as telas React, os hooks e os estilos. O login fica em `src/presentation/pages/login` e o perfil em `src/presentation/pages/ProfileView.tsx`.

O `src/main.tsx` conecta os adaptadores às telas. O domínio é independente do React, da API e do armazenamento.

### Sessão no navegador

O token Bearer fica apenas na memória da aba. Recarregar a página ou abrir o diário em outra aba exige novo login. Sair encerra a sessão local da aba atual. A expiração do token e uma resposta HTTP 401 também encerram essa sessão.

Na inicialização, o frontend remove o token e o e-mail das configurações legadas e preserva as metas numéricas. O tema e o perfil local continuam separados. A remoção local não revoga tokens já emitidos pela API.

### Instalação como aplicativo

Sirva o resultado de `bun run build` na raiz de uma origem HTTPS com suporte às rotas do React Router. Para testar localmente, execute `bun run preview` e abra o endereço em localhost. O service worker é registrado na compilação de produção.

Depois de entrar, use **Instalar aplicativo** na barra lateral ou o ícone de instalação na barra superior do celular. Se o navegador não disponibilizar o diálogo nativo, o botão mostra instruções. No iPhone e no iPad, abra o site no Safari e use **Compartilhar → Adicionar à Tela de Início**.

O aplicativo abre em `/diary`. Sem conexão, o service worker mostra uma página de recuperação para navegações. Ele não intercepta `/api` nem armazena registros, credenciais ou respostas da API.
