# Glucolog — guia visual

## Intenção

A tela Hoje prioriza as leituras, os horários e os canais de origem. A ação de registrar uma leitura fica no centro da barra inferior.

## Tokens

Os tokens vivem em `src/index.css` e são a fonte única dos estilos da aplicação.

- **Azuis.** O azul `#012589` de `public/gluco.png` define `--brand-solid` no tema claro. A família `--brand-*` fornece variações para fundos, texto e interação nos dois temas.
- **Acentos:** `--accent-mint` para progresso/realização e `--accent-apricot` para destaques secundários.
- **Estado glicêmico:** `--status-low` (âmbar), `--status-target` (menta) e `--status-high` (coral). O resumo da última leitura mostra o rótulo de estado; no gráfico, baixa é triângulo, na meta é círculo e alta é losango.
- **Tema:** claro ou escuro; a primeira visita acompanha `prefers-color-scheme`, o botão do cabeçalho troca o tema e persiste a escolha. Ambos reutilizam os mesmos nomes de tokens semânticos.
- **Tipografia:** Bricolage Grotesque Variable em títulos e destaques; Atkinson Hyperlegible em interface e leitura longa. Valores usam algarismos tabulares.
- **Forma e profundidade:** raios `--radius-sm/md/lg/xl` (10/16/24/30 px), contornos `--border` e sombras táteis `--shadow-sm/md/card`.
- **Espaçamento:** escala `--space-1` a `--space-8` (4–32 px), com composição fluida em telas menores.

## Componentes e padrões

- **Ações e navegação:** `.btn-primary`, `.btn-secondary`, barra inferior com foco visível e botão central azul para nova leitura.
- **Superfícies.** Os cartões usam `.card-surface`. Hoje e Histórico compartilham a tabela de leituras.
- **Layout responsivo.** Os cabeçalhos usam `PageHeader`. As colunas mudam conforme o espaço disponível e o gráfico recalcula a escala e a densidade dos rótulos conforme a largura do cartão.
- **Registro:** diálogo nativo com foco inicial no valor, Escape, retorno de foco ao botão e mensagens de erro anunciadas.
- **Estados:** indicador de carregamento, mensagem para listas vazias, opção de tentar de novo em caso de falha da API e confirmação de sucesso acessível.
- **Dados:** glicemia atual e tendência são a prioridade. Gráficos fornecem descrição e pontos navegáveis por teclado; estado nunca depende só da cor.

## Linguagem de motion

- Entradas de tela e diálogo usam `--motion-enter` (260 ms). Os controles usam `--motion-fast` (140 ms) e `--motion-base` (220 ms).
- As transições da interface usam CSS com `transform` e `opacity`. O gráfico usa GSAP para desenhar a curva.
- A preferência `prefers-reduced-motion` desativa as novas animações e o desenho animado da curva.

## Regras de contribuição

1. Prefira tokens semânticos a cores literais, principalmente para estados e superfícies.
2. Combine cor com texto, ícone ou forma; mantenha foco perceptível e navegação por teclado.
3. Microcopy em português brasileiro, direta e acolhedora. Evite culpa, diagnóstico novo ou promessa de conectividade.
4. Mudanças visuais não alteram endpoints, payloads, validações de domínio ou comportamento de reprocessamento/duplicidade.
