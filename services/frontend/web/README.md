# Glucolog Web

Painel em português para consultar as medições do Gluco.

- **Hoje** mostra as leituras do dia, o horário e o canal de origem (WhatsApp, Telegram ou Web).
- **Histórico** mostra os registros de segunda a domingo. Escolha uma data para abrir sua semana e clique em um dia para ver as leituras.
- **Métricas** mostra a média, as máximas e as leituras acima da meta nos períodos de hoje, últimos 7 dias e últimos 30 dias. A API fornece medições de glicose em mg/dL.
- **Perfil** exibe o e-mail da conta conectada.

## Desenvolvimento local

Com o PostgreSQL e a API Gluco rodando, execute a partir da raiz do repositório:

```sh
cd services/frontend/web
bun install --frozen-lockfile
bun run dev
```

Abra <http://localhost:5173>. O frontend consulta `/api/v1/glico/` e o Vite encaminha o pedido para `http://localhost:8080/v1/glico/`.

A página de login está em <http://localhost:5173/login>. O painel redireciona para ela quando a sessão está ausente ou expirada. Para encerrar a sessão, abra **Perfil** e clique em **Sair**.

Para usar um backend em outro endereço, configure `GLUCO_API_TARGET` no arquivo `.env.local` deste diretório. O frontend usa o prefixo `/api`.

```dotenv
GLUCO_API_TARGET=http://localhost:8081
```

Em um servidor de produção, encaminhe `/api/*` para o backend, removendo o prefixo `/api`.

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
