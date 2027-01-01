# Gluco Log — guia visual

Os layouts desktop e mobile seguem os frames do [GlucoLog no Figma](https://www.figma.com/design/ARTgiw4JLRROJPl5J4TJtD/GlucoLog?node-id=0-1).

## Componentes

- O diário usa a fonte Inter, o azul `--brand-action` nas ações primárias e `--brand-wash` nos destaques. Os tokens de texto, borda e superfície ficam em `src/presentation/styles/global.css`.
- A navegação usa uma barra lateral no desktop e uma barra inferior em telas de até 760 px. Os links indicam a rota atual e **Anotar glicemia** continua acessível em todas as telas autenticadas.
- Cada tela mantém seus estilos junto ao componente. Botões, campos e estados de foco usam os estilos compartilhados.
- Os SVGs e as ilustrações exportados do Figma ficam em `public/glucolog`. A trilha, o calendário e os gráficos do diário usam dados da API. As demonstrações da landing usam exemplos estáticos.

## Interação e acessibilidade

- O formulário de glicemia usa um diálogo nativo, que fecha com Escape e devolve o foco ao botão de origem. Os campos exibem mensagens próximas aos erros.
- O histórico descreve o volume de registros com texto e intensidade de cor. O gráfico oferece valores navegáveis por teclado.
- Cada tela de consulta tem um skeleton com a mesma estrutura do conteúdo. Ao atualizar dados já carregados, uma barra de progresso mantém os cartões visíveis. Em caso de falha, a interface oferece uma nova tentativa.
- O botão na barra superior alterna entre os temas claro e escuro e salva a preferência no navegador. O perfil exibe o nome e o avatar em modo de leitura.

## Movimento

- O diário usa a View Transition API para sobrepor a saída e a entrada do conteúdo por 310 ms. A barra lateral e a navegação inferior ficam no lugar. Quando a API do navegador está indisponível, uma animação CSS sinaliza a entrada da nova tela.
- Os controles dão feedback visual ao mudar de estado. O diálogo e a confirmação de leitura usam uma entrada curta.
- As transições são ativadas apenas com `prefers-reduced-motion: no-preference`. O foco, as rotas e os comandos continuam disponíveis com movimento reduzido.

- Os cards do diário e as seções da página inicial aparecem de forma gradual na primeira passagem pela área visível. O escalonamento tem limite de 135 ms. O conteúdo permanece disponível para foco e usa a própria transição do diário durante uma troca nativa de página.

- Em Métricas, a área e a linha do gráfico são reveladas da esquerda para a direita quando o gráfico entra na tela. Os indicadores revelam os dígitos do valor real com um movimento vertical. Com movimento reduzido, o gráfico e os valores aparecem completos.
