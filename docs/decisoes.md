# Decisões

Mais recentes primeiro. As marcas de origem estão no [README](README.md#origem-de-cada-informação).

## 30/12/2026

| Decisão | Motivo | Origem |
|---|---|---|
| "Esqueci a senha" não confere identidade, e a tela passa a mostrar o e-mail da conta | Uso pessoal, só no celular do dono | D |
| Novo exercício não vem com grupo marcado, e escolher é obrigatório | Não informado | D |
| A busca olha nome, grupo, subgrupo e equipamento, sem diferenciar acentos nem maiúsculas, e ignora o filtro | Não informado | D |
| Sair da montagem de um treino pergunta antes de descartar, só se algo mudou (DA-01) | Não informado | D |
| Para salvar um treino: nome, 1 exercício e 1 série válida em cada um; kg e reps podem ficar vazios (DA-02) | Não informado | D |
| Exercício adicionado começa com 3 séries válidas vazias (DA-03) | O dono foi avisado do padrão e não respondeu diretamente | P |
| O mesmo exercício pode se repetir no mesmo treino (DA-04) | Não informado. Contraria a sugestão da Docs | D |
| Exercício oculto ou arquivado continua nos treinos em que já está (DA-05) | Não informado | D |
| Treino nunca feito pode ser apagado; arquivado volta no fim da sequência (DA-06) | Não informado | D |
| Se o app fechar no meio da montagem de um treino novo, ele fica guardado, e criar treino pergunta se quer continuar (RN-69) | Não perder o treino que estava sendo feito. Substitui a sugestão "o que não foi salvo se perde" | D |
| O mesmo vale para a edição de um treino já salvo: abrir a edição daquele treino pergunta se quer continuar (DA-37, RN-78) | Funcionar igual ao treino novo | D |
| Desmarcar na lista um exercício já preenchido ou repetido pede confirmação e remove todas as aparições (DA-38, RN-79) | Não informado | D |
| Limites ao montar treino: kg e carga extra até 999,99; reps até 999; descanso até 60 minutos; nome até 60 letras; tempo do exercício sem limite. Zero só em kg, carga extra e descanso (RN-80) | Números absurdos eram aceitos e sumiam ao reabrir (bug B-18 dos testes) | D |
| Valor fora do limite gera aviso e não é salvo, sem cortar nem arredondar, inclusive no nome e na terceira casa decimal do kg (RN-81) | Definição da Docs a partir dos limites: impedir a digitação cortaria um texto colado sem o usuário perceber | R |
| Detalhes da etapa 4: filtro por grupos, ordem dos exercícios, decimais, tempo vazio, nome repetido, treino criado no meio do ciclo e confirmação ao arquivar (RN-70, RN-71 e RN-73 a RN-77) | Enviados em bloco; o dono pediu para mudar só o que virou a RN-69 | P |
| Repetir exercício por um botão no card, com a nova aparição no fim (DA-33, RN-72) | Mesmo bloco, não contestado | P |
| "Feito" significa ter pelo menos uma sessão finalizada (RN-67) | Definição da Docs a partir das regras, para não depender de como o banco guarda o ciclo | R |
| O visual fica como está por enquanto | O dono não gostou muito, mas prefere focar nas funções | D |
| Os testes do dono são feitos pelo Expo Go | Não informado | D |
| Cada conversa tem uma única função: Docs, desenvolvimento e testes | Usar os mesmos arquivos como fonte única | D |
| Por enquanto, o trabalho segue em esteira: regras, desenvolvimento, testes | Não informado | D |
| Etapas 1 a 3.5 aprovadas, com o teste de download interrompido das fotos pendente (PT-01 em [etapas.md](etapas.md)) | 10 de 11 testes passaram no celular; o que faltou apagaria os outros projetos do Expo Go | D |

## 24/12/2026

| Decisão | Motivo | Origem |
|---|---|---|
| Revisão visual (etapa 3.5) antes da etapa 4 | O dono achou a interface sem graça; as próximas telas já nasceriam no estilo novo | P |
| Âmbar pode preencher cards inteiros, com "osso" como segunda cor forte | As regras de cor da etapa 1 deixaram o app apagado | P |

## 23/12/2026

| Decisão | Motivo | Origem |
|---|---|---|
| Estilo industrial, âmbar sobre grafite | Referência enviada pelo dono; serve só de inspiração, porque a arte é de terceiros | D |
| Só tema escuro | O estilo escolhido depende dele | P |
| "Treino" é o nome provisório. O nome antigo que aparecia no código saiu | Não foi escolha do dono, que vai definir o nome depois | D |
| O identificador `com.appctm.treino` não muda quando o nome mudar | Mudar criaria outro app no celular, sem os treinos salvos | P |
| Uma conta por aparelho | Só há um usuário | P |
| Fotos baixadas pelo app, fora do git | O repositório é público | P |
| Exercício próprio sem foto na V1 | A foto complicaria o backup | P |

## 22/12/2026

| Decisão | Motivo | Origem |
|---|---|---|
| Recriar o app, local e com um único usuário | Ter algo que o dono use de verdade antes de crescer | D |
| Separar rotina de sessão | Editar o modelo não pode mudar o passado | D |
| Próximo treino por sequência, com liberdade para adiantar | Nenhum treino se perde e faltar um dia não quebra nada | D |
| Sem troca por "aparelho ocupado" | O dono não precisa | D |
| Sugerir só subir a carga, sem dizer quantos kg | Pedido do dono | D |
| Gatilho em 12 reps em todas as séries válidas, ajustável | Pedido do dono; ajustável porque cada pessoa usa uma faixa. Substituiu a proposta de "2 reps a mais" | D |
| Braço não se divide em dois grupos | Liberdade para combinar, como braço e ombro | D |
| Meta semanal e treino livre entram na V1 | Sugeridos pela Docs e aceitos | D |
| Nenhuma rotina pronta | O dono quer testar a criação do zero | D |
| Catálogo pronto com 70 exercícios | Sem ele, seria preciso cadastrar um por um. O dono pediu crossover alto e baixo e dips | D |
| Crucifixo inverso em ombro | Trabalha principalmente a parte de trás do ombro; a busca o encontra no dia de costas | P |
| Fotos fora do GitHub por enquanto | Os dados do free-exercise-db são de domínio público, mas as fotos podem ter dono | D |

## Divergências encontradas em 30/12/2026

Entre as anotações da Docs, o código no commit `3fca64c` e as decisões:

| Assunto | Anotação ou decisão | Código | Situação |
|---|---|---|---|
| Branch de desenvolvimento | Uma anotação dizia `main` | `feat/recriacao-app` | Vale a `feat/recriacao-app` |
| Etapas 3 e 3.5 | Anotadas como sem commit | Commitadas em 30/12 | Vale o código |
| Senha, grupo inicial e busca | Decisões de 30/12 | Comportamento anterior | Corrigido no commit `f7c8838` e testado na web (CR-01 a CR-03 em [etapas.md](etapas.md)) |
| Início sem rotina | Botão "Criar meu primeiro treino" (RN-48) | Botão "ABRIR TREINOS" | Etapa 6 |
| Faixa da semana | Semana atual (RN-50) | Não virava com o app aberto | Corrigido depois, no commit `643e4b8`; confirmar na etapa 6 (E6-08) |
| Treino nunca feito | Só sessão finalizada conta (RN-67) | Estar no ciclo ou ter sessão descartada também conta como uso | Ajustar na etapa 4, em desenvolvimento |
