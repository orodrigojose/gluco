# Produção pessoal

O Gluco usa uma base única de medições. A conta pessoal tem acesso completo. O `register-worker` usa uma conta de serviço autorizada a consultar e registrar medições. O cadastro pela API está fechado.

## Configuração

| Serviço | Variáveis |
| --- | --- |
| API | `SPRING_PROFILES_ACTIVE=prod`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_KEY`, `ADMIN_EMAIL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `REGISTER_WORKER_EMAIL`, `REGISTER_WORKER_PASSWORD`. |
| Register worker | `API_URL` com o prefixo `/v1`, por exemplo `http://127.0.0.1:8080/v1`, `KAFKA_BROKERS` e o mesmo par `REGISTER_WORKER_EMAIL` e `REGISTER_WORKER_PASSWORD` da API. |
| Webhook | `KAFKA_BROKERS` e `GLUCO_WEBHOOK_TOKEN`. |
| Telegram | `TELEGRAM_TOKEN`, `TELEGRAM_USERID`, `KAFKA_BROKERS`, `KAFKA_CLIENT_ID`, `KAFKA_CONSUMER_GROUP`, `WEBHOOK_URL` terminada em `/v1/webhook/gluco` e o mesmo `GLUCO_WEBHOOK_TOKEN` do webhook. |
| AI worker | `GEMINI_API_KEY` e `KAFKA_BROKERS`. |

Use uma chave JWT aleatória de pelo menos 32 bytes e um token aleatório para o webhook com pelo menos 32 caracteres seguros para URL. `openssl rand -hex 32` gera um valor que atende a ambos os formatos. Gere um valor independente para cada serviço e configure os segredos no ambiente de execução. Para o worker, use um e-mail ainda ausente do banco e uma senha própria.

Em um banco existente, o perfil `prod` exige que a senha configurada corresponda à conta administrativa selecionada. Se a conta antiga usa a senha de desenvolvimento, configure um novo e-mail administrativo com uma senha nova para provisionar a conta de produção. O perfil de produção aceita somente o administrador configurado e a conta técnica. As medições existentes ficam acessíveis para a nova conta pessoal.

## Subida

1. Suba PostgreSQL e Kafka, usando volumes persistentes. Os arquivos Compose existentes vinculam as portas ao loopback. Mantenha PostgreSQL, Kafka, Kafka UI e o webhook em endereços privados. Se os serviços rodarem em contêineres, use os endereços internos da rede entre eles.
2. Crie os tópicos de análise e notificação com `infrastructure/kafka/init-topics.sh` ao usar o Compose local de Kafka. Suba a API com o perfil de produção.
3. Execute `bun install --frozen-lockfile`, `bun run build` e `bun run start` nos diretórios do webhook, dos dois workers e do Telegram.
4. Compile a web e sirva os arquivos estáticos por HTTPS. Encaminhe `/api/*` à API, removendo o prefixo `/api`. Sirva `index.html` para `/login` e limite tentativas de login no proxy.
5. No mobile, configure em **Perfil** a URL HTTPS que encaminha para a API. Se a API estiver atrás do mesmo proxy da web, a URL termina em `/api`. Entre com a conta pessoal.

## Validação

- Confirme que a consulta sem token retorna `401` e que o cadastro não cria uma conta.
- Confira login, listagem e logout na web e no mobile. Para a conta do worker, confirme que a consulta e o registro funcionam e que edição e exclusão retornam `403`.
- Registre uma medição de teste pelo Telegram, confira a resposta do bot e encontre o registro na web e no mobile. Confira que o webhook sem token retorna `401`.
