# Plano das 8 etapas

Cada etapa é testada pelo dono no celular antes da próxima. Situação em 30/12/2026, até o commit `5a6ad48`.

| Etapa | Objetivo | Situação |
|---|---|---|
| 1 | Limpeza, visual e banco local | Aprovada pelo dono |
| 2 | Splash, login e cadastro | Aprovada pelo dono |
| 3 | Catálogo de exercícios | Aprovada pelo dono, com um teste pendente (PT-01) |
| 3.5 | Revisão visual | Aprovada pelo dono. Visual mantido por enquanto |
| **4** | **Criar e organizar treinos** | **Em desenvolvimento**, sem dúvida que trave |
| 5 | Treino em andamento, treino livre e resumo | Não começou |
| 6 | Início e meta semanal | Não começou |
| 7 | Histórico e gráficos | Não começou |
| 8 | Perfil e backup | Não começou |

**Como as etapas 1 a 3.5 foram aprovadas:** depois das correções, passaram no reteste da conversa Testando, feito na web, e o dono testou no celular, pelo Expo Go: 10 de 11 testes passaram e 1 não foi executado, a PT-01.

**Valem para todas as etapas:** lint e typecheck passam, os dados anteriores são preservados ao atualizar, o teclado não cobre campos, nenhuma foto de exercício entra no git e nada da etapa seguinte é antecipado.

## Pendências de teste

| Nº | O que falta testar | Por que não foi feito | Quando |
|---|---|---|---|
| PT-01 | Download das fotos interrompido com rede ruim (RN-20): nenhuma foto pode ficar quebrada, e as que faltam devem baixar depois | Exigia limpar os dados do Expo Go, o que apagaria os outros projetos dele | Quando houver app instalado, que tem dados próprios (DA-30) |

A correção da PT-01 está no código, mas só foi conferida por leitura. O reteste na web não cobre esse ponto, porque na web o app não baixa as fotos para o aparelho (**C**).

## Correções antes da etapa 4

Diferenças entre o commit `3fca64c` e as decisões. **As três foram corrigidas no commit `f7c8838` e testadas na web.**

| Nº | Antes | Correção | Regra |
|---|---|---|---|
| CR-01 | "Esqueci a senha" não mostra o e-mail da conta | Mostrar o e-mail | RN-06 |
| CR-02 | Novo exercício abre com Peito marcado | Nenhum grupo marcado, com erro ao salvar sem escolher | RN-13 |
| CR-03 | A busca olha só o nome | Olhar nome, grupo, subgrupo e equipamento | RN-14 |

## Etapa 1: limpeza, visual e banco local

**Entra:** remoção do app antigo, 4 abas (Início, Treinos, Evolução, Perfil), tema escuro e banco local com migrations.

- **E1-01** O app abre no Android sem erro e navega pelas 4 abas.
- **E1-02** Os dados continuam salvos depois de fechar e abrir.
- **E1-03** Não aparece nada do que está fora da V1, nem o nome antigo.

## Etapa 2: splash, login e cadastro

**Entra:** RN-01 a RN-07.

- **E2-01** Sem conta, o app abre no Login, com "Criar cadastro". Cadastro válido entra direto no Início.
- **E2-02** Campo vazio, e-mail inválido, senha com 7 caracteres e confirmação diferente mostram erro no campo certo.
- **E2-03** Fechar o app de verdade e reabrir mantém o login.
- **E2-04** Depois de Sair, o botão voltar do Android não volta para dentro do app, e "Criar cadastro" não aparece.
- **E2-05** Senha errada e e-mail errado mostram a mesma mensagem.
- **E2-06** "Esqueci a senha" mostra o e-mail da conta e não pede prova de identidade. A senha nova funciona, a antiga não, e os dados continuam.

## Etapa 3: catálogo de exercícios

**Entra:** RN-08 a RN-20.

- **E3-01** Aparecem 70 exercícios, nas quantidades da RN-08, e continuam 70 depois de reabrir. Exercícios próprios e ocultos mudam esse total.
- **E3-02** Só com o catálogo original, a busca encontra estas quantidades, com qualquer filtro marcado:

| Busca | Resultados |
|---|---|
| `triceps` | 7 |
| `biceps` | 7 |
| `peito` | 12 |
| `costas` | 12 |
| `ombro` | 11 |
| `polia` | 13 |
| `maquina` | 14 |

- **E3-03** `TRÍCEPS`, `tríceps` e `triceps` dão o mesmo resultado.
- **E3-04** Marcar Peito e Ombro, sem busca, mostra só os dois grupos.
- **E3-05** Novo exercício abre sem grupo. Salvar sem grupo mostra erro. Em Braço, salvar sem bíceps ou tríceps também.
- **E3-06** Criar, editar e excluir um exercício próprio funciona e se mantém depois de reabrir. Excluir pede confirmação.
- **E3-07** Exercício do catálogo não tem Editar nem Excluir. Ocultar tira da lista e Restaurar devolve.
- **E3-08** Com as fotos já baixadas e o app aberto, elas aparecem em modo avião. No Expo Go, não feche o app neste teste: ele pode precisar do computador para abrir.

O arquivamento e o travamento de um exercício usado (RN-16 e RN-17) só podem ser testados a partir da etapa 4.

## Etapa 3.5: revisão visual

**Entra:** blocos em âmbar e osso, números grandes, faixa da semana no Início e a Vitrine, uma tela só de desenvolvimento com dados de exemplo.

- **E35-01** Nada fica cortado ou ilegível em tela de 360 px nem com a fonte do sistema aumentada.
- **E35-02** Dados de exemplo aparecem só na Vitrine.

O dono não gostou muito do resultado, mas decidiu manter. Gosto visual não é erro nesta fase; texto cortado ou ilegível é.

## Etapa 4: criar e organizar treinos

**Objetivo:** o dono consegue montar as próprias rotinas do zero e colocá-las na ordem que quiser.

**Situação:** em desenvolvimento em 30/12/2026. Só a DA-40 e a DA-43 estão abertas, e não travam.

**Entra:** RN-21 a RN-28 e RN-61 a RN-81, com a lista de exercícios da etapa 3 em modo de seleção.
**Não entra:** iniciar treino (etapa 5), próximo treino e Pular (etapa 6). A RN-76 só pode ser testada na etapa 6. O botão Iniciar da RN-26 só aparece na etapa 5.

- **E4-01** Sem rotina, a aba Treinos convida a criar a primeira.
- **E4-02** Dá para escolher mais de um grupo e marcar vários exercícios. Buscar ou mudar o filtro não perde os já marcados.
- **E4-03** A busca encontra e permite marcar exercício de grupo não escolhido.
- **E4-04** Cada exercício mostra os campos do seu tipo: kg e reps; reps e carga extra opcional; ou tempo.
- **E4-05** Em exercício com dois halteres, a tela avisa que o kg é de cada um.
- **E4-06** Dá para adicionar e remover séries e marcar aquecimento ou válida dentro do card.
- **E4-07** O descanso começa com o padrão do Perfil, que hoje é 90 s, e muda só naquele exercício.
- **E4-08** A rotina salva entra no fim da lista e continua igual depois de reabrir o app.
- **E4-09** Arrastar muda a ordem, e a nova ordem continua depois de reabrir.
- **E4-10** Editar nome, exercícios, séries e descanso salva corretamente, sem duplicar a rotina.
- **E4-11** Exercício próprio presente em uma rotina é arquivado ao excluir, e o tipo dele fica travado.
- **E4-12** Criar as 4 rotinas do exemplo da RN-33 funciona do começo ao fim.

**Sair sem salvar (RN-61)**
- **E4-13** Abrir Novo treino, ou editar um existente, e sair sem mudar nada não pergunta.
- **E4-14** Com algo escolhido, preenchido ou alterado, sair pergunta antes. Continuar mantém tudo como estava; descartar não cria nem altera o treino. Testar o voltar da tela e o do Android.

**Salvar (RN-62 e RN-63)**
- **E4-15** Não salva, e mostra o que falta, em cada caso: sem nome, nome só com espaços, sem exercício, exercício sem série e exercício só com aquecimento.
- **E4-16** Salva com kg e reps vazios. Ao reabrir, os campos continuam vazios, não com 0.
- **E4-17** Exercício adicionado vem com 3 séries válidas, sem kg nem reps.

**Exercício repetido (RN-64)**
- **E4-18** Um treino com o mesmo exercício duas vezes salva e reabre com as duas aparições, na mesma ordem.
- **E4-19** Mudar séries, kg, reps ou descanso de uma aparição não altera a outra. Remover uma mantém a outra.
- **E4-20** Uma aparição completa e outra sem série válida não salva, e o erro aponta a certa.

**Exercício oculto ou arquivado (RN-65)**
- **E4-21** Ocultar um exercício do catálogo que está em um treino não muda o treino: ele abre, mostra o exercício e pode ser editado e salvo. O mesmo vale para um próprio arquivado.
- **E4-22** Esse exercício não aparece na seleção, nem pela busca, até ser restaurado.

**Excluir, arquivar e restaurar (RN-26, RN-27 e RN-66 a RN-68)**
- **E4-23** Excluir treino nunca feito pede confirmação. Cancelar não muda nada; confirmar apaga, e ele não aparece entre os arquivados nem depois de reabrir.
- **E4-24** Editar, reordenar ou arquivar e restaurar um treino não impede de apagá-lo depois.
- **E4-25** Arquivar tira o treino da lista, e existe um lugar para ver os arquivados.
- **E4-26** Restaurar devolve o treino no **fim** da lista, mesmo que antes fosse o primeiro, com os mesmos exercícios, séries e descansos.
- **E4-27** Arquivar pede confirmação. Cancelar mantém o treino na lista.

**Rascunho do treino novo (RN-69)**

"Fechar o app" aqui é tirá-lo dos recentes, sem tocar em voltar. No Expo Go, deixe o computador ligado para o app abrir de novo.

- **E4-28** Montar um treino com 2 grupos, 3 exercícios, um deles repetido, aquecimento, kg, reps, alguns campos vazios, descanso alterado e nome. Esperar 2 segundos, fechar e abrir: o app não pergunta nada, e o treino não está na lista. Tocar em criar treino pergunta se quer continuar.
- **E4-29** Continuar mostra tudo igual, inclusive a ordem e os campos vazios, na tela em que parou. Repetir fechando em cada tela: grupos, exercícios, séries e nome.
- **E4-30** Começar do zero abre a montagem vazia. Fechar e abrir sem escolher nada: criar treino não pergunta mais.
- **E4-31** Fechar a pergunta sem escolher mantém o rascunho, e ela aparece na próxima vez.
- **E4-32** Continuar e salvar cria um único treino, no fim da lista. Depois disso, criar treino não pergunta mais, nem após reabrir o app.
- **E4-33** Abrir a montagem e fechar o app sem escolher nada, ou depois de desfazer tudo, não gera pergunta.
- **E4-34** Sair de propósito e descartar não deixa rascunho, nem após reabrir o app. Continuar um rascunho e sair sem mudar nada também pergunta antes de descartar.
- **E4-35** Ir para outro app ou bloquear a tela e voltar mantém a montagem aberta, sem pergunta.
- **E4-36** Com o app reaberto, ocultar um exercício que está no rascunho e continuar: ele ainda está lá, e o treino pode ser salvo.
- **E4-37** Com o app reaberto, apagar um exercício próprio que só está no rascunho e continuar: o app avisa qual saiu, e o resto está igual. Se era o único, não dá para salvar sem escolher outro.
- **E4-38** Com rascunho, sair da conta e entrar de novo: criar treino pergunta se quer continuar.

**Rascunho da edição (RN-78)**
- **E4-39** Editar nome, séries, kg e exercícios de um treino salvo, esperar 2 segundos, fechar e abrir o app: a lista e a tela de ver mostram a versão salva, sem pergunta.
- **E4-46** Abrir a edição daquele treino pergunta. Continuar mostra todas as mudanças, na tela em que parou. Salvar atualiza o mesmo treino, na mesma posição, sem duplicar, e a edição não pergunta mais.
- **E4-47** Descartar abre a edição com o que estava salvo, e a pergunta não volta, nem após reabrir o app. Fechar a pergunta sem escolher mantém o rascunho.
- **E4-48** Abrir a edição e fechar o app sem mudar nada, ou depois de desfazer tudo, não gera pergunta.
- **E4-49** Sair de propósito da edição e descartar não deixa rascunho, e o treino continua como estava salvo.
- **E4-50** Com rascunhos de um treino novo, da edição do treino A e da edição do treino B, cada um pergunta só no seu lugar e com o seu conteúdo. Descartar um mantém os outros. Editar o treino C não pergunta nada.
- **E4-51** Com rascunho da edição do treino A, arquivar e restaurar A: ele volta com a versão salva, e abrir a edição pergunta se quer continuar.
- **E4-52** Com rascunho da edição do treino A, apagar A de vez: nada mais pergunta por ele, e os outros rascunhos continuam.

**Detalhes não contestados (RN-70 a RN-75)**
- **E4-40** Na lista, tocar em um exercício marca, e tocar de novo, sem repetição e sem kg, reps nem tempo, desmarca sem perguntar. Tocar nunca cria repetição.
- **E4-41** "Repetir exercício" adiciona a nova aparição no fim, com 3 séries válidas vazias. Exercício oculto não tem o botão.
- **E4-42** Mudar a ordem dos exercícios se mantém depois de salvar e reabrir.
- **E4-43** Digitar 2,5 kg salva e reabre como 2,5.
- **E4-44** Exercício de tempo salva com o tempo vazio.
- **E4-45** Nome igual ao de outro treino mostra aviso e deixa salvar.

**Desmarcar na lista (RN-79)**
- **E4-53** Com kg, reps ou tempo preenchido em uma série, voltar à lista e desmarcar pede confirmação. Cancelar mantém tudo, com o exercício ainda marcado.
- **E4-54** Com o exercício repetido, mesmo vazio, desmarcar pede confirmação. Confirmar remove todas as aparições e mantém os outros exercícios.
- **E4-55** Marcar de novo o exercício removido o coloca no fim, com 3 séries válidas vazias.
- **E4-56** Ao editar um treino salvo, desmarcar e confirmar só altera o treino depois de salvar.

**Limites (RN-80 e RN-81)**

"Não salva" aqui inclui: o app diz qual é o limite, e o campo continua com o que foi digitado.

- **E4-57** Kg `999,99` salva e reabre igual. Kg `1000` não salva. O mesmo vale para a carga extra.
- **E4-58** Kg `22,25` salva e reabre igual. Kg `22,125`, `2,500` e `999,999` não salvam nem são arredondados.
- **E4-59** Reps `1` e `999` salvam e reabrem iguais. Reps `0` e `1000` não salvam.
- **E4-60** Kg `0`, carga extra `0` e descanso `0` salvam e reabrem como 0, não vazios.
- **E4-61** Carga extra vazia salva e reabre vazia, não com 0. Kg, reps e tempo vazios seguem o E4-16 e o E4-44.
- **E4-62** Tempo `1` e `86400` segundos salvam e reabrem iguais. Tempo `0` não salva.
- **E4-63** Tempo `9007199254740991` salva e reabre com os mesmos algarismos. Com `9007199254740993` ou 400 algarismos, só há dois resultados aceitos: reabrir idêntico, ou avisar que o aparelho não consegue guardar e não salvar. Nunca reabre vazio ou diferente.
- **E4-64** Descanso de `3600` segundos salva e reabre igual. `3601` não salva. Partindo de `3600`, o botão de mais não passa disso; partindo de `0`, o de menos não fica negativo.
- **E4-65** Nome com 60 letras salva e reabre inteiro. Com 61, digitado ou colado, o app avisa, não corta e não salva. Espaços no meio contam; 60 letras com espaços nas pontas salvam.
- **E4-66** Com reps `1000` só na 2ª série da 2ª aparição de um exercício repetido, o erro aponta o exercício, a aparição, a série e o limite. Corrigir para `999` permite salvar. Repetir com a série de aquecimento.
- **E4-67** Digitar kg `1000`, esperar 2 segundos, fechar e abrir o app e continuar o rascunho: o `1000` está lá, e o treino só salva depois da correção. Vale para treino novo e para edição.
- **E4-68** Um treino salvo antes destes limites, com kg `1000` ou nome de 61 letras, aparece na lista e abre para ver e editar com o valor original. Sair sem mudar nada não pergunta. Mudar só outro campo e salvar pede a correção; depois dela, salva.
- **E4-69** O treino do E4-68 pode ser reordenado, arquivado e restaurado sem correção, e o valor continua o mesmo.

Na etapa 4 ainda não existem sessões, então todo treino é "nunca feito". Os outros casos da RN-67 são testados no E5-15.

**Notas do código base (C), para o desenvolvimento:**
- O banco já tem as tabelas de rotina, exercícios da rotina e séries.
- O acesso a dados só cria a rotina com nome e a exclui ou arquiva. Faltam salvar exercícios e séries, editar e reordenar.
- Não há biblioteca de gestos instalada para arrastar. A escolha precisa funcionar no Expo Go.
- **Excluir treino precisa mudar para cumprir a RN-67.** Hoje, tanto o acesso a dados quanto a proteção do banco tratam como "usada" a rotina que está no ciclo ou tem qualquer sessão, mesmo descartada. O critério é um só: existe sessão finalizada? Estar no ciclo, ter sido pulada ou ter sessão descartada não pode impedir a exclusão. A proteção do banco para rotina feita continua, e o ajuste entra em uma migration nova.
- O banco já aceita o mesmo exercício duas vezes na rotina, com séries e descanso próprios. Cada aparição precisa ser identificada por ela mesma, e não pelo exercício.
- A sessão guarda a ordem dos exercícios, mas não de qual aparição da rotina cada um veio. Isso importa na etapa 5 (RN-43 e DA-34).

## Etapa 5: treino em andamento, treino livre e resumo

**Entra:** RN-29 a RN-46, com o registro no ciclo ao finalizar, e a exclusão de treino já feito (RN-27 e RN-67).

- **E5-01** Fechar o app no meio do treino e reabrir mantém séries, valores e tempo.
- **E5-02** Iniciar outro treino com um aberto oferece continuar, finalizar ou descartar.
- **E5-03** Kg e reps vêm da última vez naquele exercício, mesmo de outra rotina.
- **E5-04** Concluir uma série inicia o descanso daquele exercício.
- **E5-05** Série não marcada não aparece na sessão salva.
- **E5-06** Os exemplos da RN-37 dão o resultado esperado, sem mostrar kg sugerido.
- **E5-07** Mudar exercícios ou séries faz o app perguntar se atualiza a rotina. Responder não mantém a rotina como estava.
- **E5-08** Uma hora depois da última série marcada, a notificação chega com as duas opções. Finalizar por ela usa a hora da última série feita.
- **E5-09** O resumo mostra duração, volume, recordes e onde subir a carga.
- **E5-10** O treino livre não muda a fila. Salvo como rotina, vai para o fim, já feito no ciclo.
- **E5-11** O exemplo da RN-33 dá a mesma sequência de "próximo".
- **E5-12** Com exercício repetido, cada aparição usa o próprio descanso.
- **E5-13** Com exercício repetido, atualizar a rotina muda só a aparição alterada.
- **E5-14** Com exercício repetido, o recorde do resumo é a maior carga entre as aparições, mostrado uma vez.
- **E5-15** Cada linha da tabela da RN-67 dá o resultado esperado ao excluir. Ao arquivar um treino feito, as sessões dele continuam salvas.

Conforme a [documentação do Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/), notificações locais funcionam no Expo Go. As remotas, que este app não usa, não funcionam nele no Android.

## Etapa 6: Início e meta semanal

**Entra:** RN-47 a RN-52, incluindo a escolha da meta.

- **E6-01** O Início mostra o treino em andamento ou, sem ele, o próximo do ciclo.
- **E6-02** Escolher outro mantém a próxima da fila. Pular tira a rotina só deste ciclo.
- **E6-03** Sem rotina, aparece "Criar meu primeiro treino", que abre a criação.
- **E6-04** O último treino abre o detalhe.
- **E6-05** Com meta 4 e 5 treinos, aparece "5 de 4". Descartado não conta.
- **E6-06** Treino no domingo às 23h conta na semana que termina naquele domingo.
- **E6-07** Mudar a meta não altera semanas anteriores.
- **E6-08** O dia e a semana viram mesmo com o app aberto. A correção já está no código, no commit `643e4b8` (**C**); confirmar nesta etapa.
- **E6-09** Em um ciclo A, B, C com A e B feitos, criar D: os próximos são C, depois D, e só então um novo ciclo (RN-76).

**Nota do código base (C):** os totais do Início e da Evolução leem no máximo 500 sessões, então param de crescer nesse número.

## Etapa 7: histórico e gráficos

**Entra:** RN-53 a RN-58.

- **E7-01** O histórico lista as sessões por data e abre o detalhe.
- **E7-02** Corrigir a carga de uma sessão antiga atualiza recorde e gráficos.
- **E7-03** Aquecimento não aparece em recorde nem em gráfico.
- **E7-04** Os gráficos têm as abas das RN-55 a RN-57, e exercício de tempo mostra só Tempo.
- **E7-05** Os filtros de 1, 3 e 6 meses e tudo mudam o período.
- **E7-06** Editar uma rotina não altera nada no histórico.
- **E7-07** Sessão com exercício repetido gera um só ponto no dia: Peso com a maior carga, Repetições e Volume com a soma.

## Etapa 8: Perfil e backup

**Entra:** RN-59 e RN-60, e a remoção da Vitrine.

- **E8-01** Mudar o descanso padrão e as reps para sugerir carga passa a valer nas telas que os usam.
- **E8-02** Exportar gera um arquivo. Importar em uma instalação limpa recupera rotinas, sessões, exercícios próprios e meta.
- **E8-03** Arquivo inválido mostra erro e não altera os dados atuais.
- **E8-04** A Vitrine não existe mais.
