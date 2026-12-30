# Regras de negócio

Origem: **D** = decidido pelo dono, **P** = proposta não contestada, **R** = resulta de regras já decididas, **C** = só no código. Detalhes no [README](README.md#origem-de-cada-informação).

Regra escrita não significa função pronta: a situação de cada etapa está em [etapas.md](etapas.md).

## Conta e senha (etapa 2)

| Nº | Regra | Origem |
|---|---|---|
| RN-01 | A conta e os dados ficam só no aparelho, sem servidor. A internet só é usada para baixar as fotos dos exercícios. | D |
| RN-02 | Existe uma única conta por aparelho. Com conta criada, o Login não mostra "Criar cadastro". | P |
| RN-03 | O cadastro pede nome, e-mail, senha e confirmação, e entra direto no Início. O e-mail precisa ter formato válido e é salvo em minúsculas, sem espaços nas pontas. A senha tem no mínimo 8 caracteres. | P |
| RN-04 | O usuário entra uma vez e continua logado até tocar em Sair (**D**). Sair não apaga dados (**P**). | D/P |
| RN-05 | Login errado mostra sempre "E-mail ou senha incorretos", sem dizer qual dos dois. | P |
| RN-06 | "Esqueci a senha" cria uma nova senha no próprio aparelho, **sem conferir identidade**. É intencional. A tela mostra o e-mail da conta e nenhum treino é apagado (**D**). Ela avisa que não há envio de e-mail e pede uma confirmação (**P**). | D/P |
| RN-07 | A senha nunca é salva nem registrada em texto puro. Sem login, nenhuma tela interna abre, nem por link direto ou pelo botão voltar. | P |

## Exercícios (etapa 3)

| Nº | Regra | Origem |
|---|---|---|
| RN-08 | O catálogo vem com 70 exercícios: peito 12, costas 12, ombro 11, braço 14, perna 15, core 6. Reabrir o app não duplica. | D |
| RN-09 | Os grupos são peito, costas, ombro, braço, perna e core. Braço é um grupo só (**D**). Bíceps e tríceps servem para organizar a lista de Braço (**P**). | D/P |
| RN-10 | Cada exercício conta em um único grupo principal. Supino soma em peito, não em tríceps. | P |
| RN-11 | Há três tipos: **carga + reps**, **peso do corpo** (carga extra opcional) e **tempo**. | D |
| RN-12 | Em exercício com dois halteres, o kg registrado é o de **cada** halter. | D |
| RN-13 | Em Novo exercício, nenhum grupo vem marcado e escolher um é obrigatório (**D**). Em Braço, também é obrigatório escolher bíceps ou tríceps (**P**). | D/P |
| RN-14 | A busca olha nome, grupo, subgrupo e equipamento. Não diferencia acentos nem maiúsculas e **ignora o filtro de grupo marcado**. | D |
| RN-15 | Sem busca, a lista pode ser filtrada por um ou mais grupos. | P |
| RN-16 | O usuário pode criar exercícios próprios (**D**) e editá-los (**P**). Depois de usado, o tipo e o "usa dois halteres" não mudam mais (**P**). Não há foto em exercício próprio na V1 (**P**). | D/P |
| RN-17 | Exercício próprio já usado é arquivado, nunca apagado (**D**). Se nunca foi usado, é apagado. Os dois casos pedem confirmação (**P**). | D/P |
| RN-18 | Exercício do catálogo não é editado nem apagado, só ocultado. Ocultos e arquivados podem ser vistos e restaurados. | P |
| RN-19 | Nome repetido mostra um aviso, ignorando acentos e maiúsculas. Se deve bloquear, está em [DA-07](duvidas.md). | P |
| RN-20 | Os arquivos de foto **nunca entram no repositório**, que é público (**D**). O app baixa as fotos depois do login, em segundo plano, e elas passam a funcionar sem internet. Sem foto, aparece o ícone do grupo (**P**). | D/P |

Para exercício, "usado" significa estar em uma rotina ou em uma sessão (**C**). Para treino, vale a RN-67.

## Treinos (etapa 4)

| Nº | Regra | Origem |
|---|---|---|
| RN-21 | Rotina e sessão são separadas. Editar uma rotina nunca altera sessões passadas. | D |
| RN-22 | Criar segue esta ordem: um ou mais grupos → exercícios, com imagem, nome e busca → séries, kg, reps e descanso → nome. | D |
| RN-23 | Uma rotina pode misturar grupos, por exemplo braço e ombro. | D |
| RN-24 | Rotina nova entra no fim da sequência. | D |
| RN-25 | O app não vem com rotina pronta. O usuário cria as suas do zero. | D |
| RN-26 | A aba Treinos lista as rotinas na ordem da sequência. Dá para arrastar para reordenar, e abrir uma para ver, editar, iniciar ou arquivar. | D |
| RN-27 | Rotina já feita é arquivada, nunca apagada, e o histórico dela continua. O que é "feita" está na RN-67. | D |
| RN-28 | O descanso padrão é de 90 segundos, editável por exercício. | D |
| RN-61 | Ao sair da montagem ou da edição de um treino, o app pergunta antes de descartar, **só se algo mudou** (**D**). Vale para o voltar da tela e o do Android. Passar de uma tela da montagem para outra, criar um exercício próprio no meio dela ou trocar de app não é sair (**R**). | D/R |
| RN-62 | Para salvar, são obrigatórios o nome, 1 exercício e 1 série **válida** em cada exercício. Kg e reps podem ficar vazios (**D**). Vazio continua vazio, não vira zero (**R**). | D/R |
| RN-63 | Exercício adicionado começa com 3 séries válidas, vazias. | P |
| RN-64 | O mesmo exercício pode aparecer mais de uma vez no mesmo treino. As consequências estão abaixo. | D |
| RN-65 | Exercício ocultado ou arquivado continua nos treinos em que já está e só some das novas escolhas (**D**). Se for retirado do treino, só volta a ser escolhido depois de restaurado (**R**). | D/R |
| RN-66 | Treino **nunca feito** pode ser apagado de vez, com confirmação. | D |
| RN-67 | Treino **feito** é o que tem pelo menos uma sessão finalizada. Todo o resto é nunca feito, conforme a tabela abaixo. | R |
| RN-68 | Treino arquivado pode voltar e entra no fim da sequência (**D**). Enquanto está arquivado, sai da sequência e não pode ser o próximo (**R**). | D/R |
| RN-69 | Se o app fechar no meio da montagem de um treino **novo**, o que estava sendo montado não se perde. Ao abrir de novo e tocar em criar treino, o app pergunta se quer continuar de onde parou. Os detalhes estão em [Rascunho](#rascunho-do-treino-novo). | D |
| RN-70 | Os grupos escolhidos no começo só filtram a lista, sem limitar o treino. | P |
| RN-71 | Dá para mudar a ordem dos exercícios dentro do treino. | P |
| RN-72 | Na lista de seleção, tocar marca e desmarca. Para repetir, o card do exercício tem o botão "Repetir exercício", e a nova aparição entra no fim (**P**). Ela começa como qualquer exercício adicionado (RN-63), e exercício oculto não tem o botão (**R**). | P/R |
| RN-73 | Kg aceita decimais com vírgula, como 2,5. | P |
| RN-74 | Exercício de tempo pode ser salvo com o tempo vazio. | P |
| RN-75 | Nome de treino repetido só avisa e deixa salvar. | P |
| RN-76 | Treino criado no meio de um ciclo já entra nele como pendente, no fim. | P |
| RN-77 | Arquivar um treino pede confirmação. | P |
| RN-78 | Se o app fechar durante a **edição** de um treino já salvo, as mudanças também ficam guardadas. Ao abrir a edição daquele treino, o app pergunta se quer continuar. Os detalhes estão em [Rascunho da edição](#rascunho-da-edição). | D |
| RN-79 | Desmarcar na lista um exercício **já preenchido ou repetido** pede confirmação e remove todas as aparições. Os detalhes estão em [Desmarcar na lista](#desmarcar-na-lista). | D |
| RN-80 | Ao montar ou editar um treino, kg, carga extra, reps, descanso e nome têm limite. O tempo do exercício não tem. Zero só vale em kg, carga extra e descanso. Os valores estão em [Limites ao montar treino](#limites-ao-montar-treino). | D |
| RN-81 | Valor fora do limite não é salvo no treino nem alterado em silêncio. O app aponta onde está e qual é o limite, e o que foi digitado continua no campo. | R |

### Rascunho do treino novo

A RN-69 é decisão do dono. Os detalhes abaixo resultam dela e das outras regras (**R**):

| Assunto | Como funciona |
|---|---|
| O que fica guardado | Tudo: grupos, exercícios e a ordem deles, séries e o tipo de cada uma, kg, reps, tempo, descanso, nome e a tela em que parou |
| Quando é guardado | A cada mudança, sem esperar trocar de tela ou sair. Uma mudança feita há mais de 2 segundos não pode se perder, mesmo que o app feche de repente |
| Quando existe | A partir da primeira escolha ou do primeiro campo preenchido. Montagem vazia, ou que voltou a ficar vazia, não é rascunho |
| Quando pergunta | Só ao tocar em criar treino, em qualquer botão que faça isso. Abrir o app não pergunta nada |
| Continuar | Volta à tela em que parou, com tudo como estava |
| Começar do zero | Descarta o rascunho e abre a montagem vazia |
| Fechar a pergunta sem escolher | Mantém o rascunho e não abre a montagem |
| Sair de propósito | Vale a RN-61: pergunta antes. Se descartar, não sobra rascunho. Um rascunho continuado já tem conteúdo, então sair dele também pergunta |
| Lista e sequência | Rascunho não é treino: não aparece na lista, não entra na sequência nem no ciclo e não conta nos totais |
| Quando some | Ao salvar o treino, ao começar do zero ou ao descartar. Não vence com o tempo, e só existe um por vez |
| Sair da conta | O rascunho continua, porque Sair não apaga dados (RN-04). Depois de entrar de novo, a pergunta aparece |

**Se um exercício do rascunho mudou antes de continuar (R):**

| O que aconteceu | Ao continuar |
|---|---|
| Foi ocultado ou arquivado | Continua no rascunho, como na RN-65 |
| Foi apagado de vez | Sai do rascunho com todas as aparições, o app avisa qual saiu e o resto fica igual. Estar só no rascunho não conta como "usado" |
| Foi editado | Aparece com os dados atuais. Se o tipo mudou, as séries continuam, e os campos que não existem no novo tipo são descartados |

### Rascunho da edição

A RN-78 é decisão do dono. Vale tudo o que está acima sobre o que e quando guardar, sair da conta e exercícios que mudaram, com estas diferenças (**R**):

| Assunto | Como funciona |
|---|---|
| Treino salvo | Só muda ao salvar a edição. Até lá, a lista e a tela de ver mostram a versão salva |
| Quando existe | Quando há diferença em relação ao treino salvo. Abrir a edição sem mudar nada, ou desfazer tudo, não deixa rascunho |
| Quando pergunta | Só ao abrir a edição **daquele** treino |
| Continuar | Volta à tela em que parou, com as mudanças |
| Descartar | Apaga o rascunho e abre a edição com o que estava salvo |
| Fechar a pergunta sem escolher | Mantém o rascunho e não abre a edição |
| Sair de propósito | Vale a RN-61. Se descartar, não sobra rascunho e o treino fica como estava salvo |
| Salvar | Atualiza o mesmo treino, sem criar outro nem mudar a posição dele na sequência. O rascunho some |
| Vários rascunhos | O de treino novo e os de edição são separados, um por treino. Continuar, salvar ou descartar um não mexe nos outros |
| Treino arquivado antes de continuar | O rascunho fica guardado. Quem volta ao restaurar é a versão salva, e abrir a edição pergunta se quer continuar |
| Treino apagado de vez antes de continuar | O rascunho da edição é apagado junto, e nada pergunta por ele |

Se a rotina for atualizada por um treino feito enquanto existe um rascunho de edição, vale a [DA-39](duvidas.md), da etapa 5.

### Desmarcar na lista

| Situação do exercício | Ao desmarcar | Origem |
|---|---|---|
| Aparece uma vez, com kg, reps ou tempo preenchido em alguma série | Pede confirmação | D |
| Aparece mais de uma vez, mesmo sem nada preenchido | Pede confirmação | D |
| Aparece uma vez, sem kg, reps nem tempo | Desmarca direto (RN-72) | R |

Confirmar remove todas as aparições, com as séries e o descanso delas (**D**). Cancelar mantém tudo, e o exercício continua marcado (**R**). Marcar de novo começa como exercício novo: no fim, com 3 séries vazias (**R**). Para tirar só uma aparição, remova pelo card (**R**). Exercício oculto não está na lista, então só sai pelo card (**R**).

Mudar só o descanso, a quantidade de séries ou o aquecimento está na [DA-40](duvidas.md).

### Limites ao montar treino

Valores da RN-80, decididos pelo dono (**D**):

| Campo | Menor | Maior | Pode ficar vazio? |
|---|---|---|---|
| Kg e carga extra | 0 | 999,99 | Sim (RN-11 e RN-62) |
| Reps | 1 | 999 | Sim (RN-62) |
| Tempo do exercício | 1 segundo | Sem limite | Sim (RN-74) |
| Descanso | 0 | 60 minutos (3600 segundos) | Está na [DA-43](duvidas.md) |
| Nome do treino | 1 letra | 60 letras | Não (RN-62) |

Os detalhes abaixo resultam da RN-80 e das outras regras (**R**):

| Assunto | Como funciona |
|---|---|
| Onde vale | Em toda série, válida ou de aquecimento, e em cada aparição. Com dois halteres, o limite é o de cada um (RN-12) |
| O que o app mostra | Em kg, reps e tempo: o exercício, a série e o limite. No descanso: o exercício e o limite. Se o exercício se repete, diz qual aparição |
| Casas decimais do kg | Até duas. Com a terceira, mesmo que seja zero, o app avisa e não salva. Não arredonda nem corta |
| Zero e vazio | São diferentes: 0 reabre como 0, e vazio reabre vazio |
| Nome | Dá para digitar ou colar mais de 60, mas o app avisa e não salva. Não corta o texto. Letras, números, símbolos e espaços contam, menos os espaços nas pontas |
| Botões de mais e menos do descanso | Não levam o valor para fora do limite |
| Tempo muito grande | Reabre com os mesmos algarismos. Se o aparelho não consegue guardar o número com exatidão, o app avisa e não salva. É limitação técnica, não limite do app |
| Rascunho | Guarda o que foi digitado, mesmo fora do limite (RN-69 e RN-78). A correção só é exigida ao salvar o treino |
| Treino ou rascunho já salvo com valor fora do limite | Abre normalmente e mostra o valor. A correção é pedida ao salvar a edição, mesmo que a mudança tenha sido em outro campo. Ver, reordenar, arquivar e restaurar não exigem correção |

O registro das séries durante o treino está na [DA-41](duvidas.md).

### Exercício repetido no mesmo treino

Cada vez que o exercício entra no treino é uma **aparição**. Tudo abaixo resulta da RN-64 com as outras regras (**R**):

| Assunto | Como funciona | Vem de |
|---|---|---|
| Séries e descanso | Cada aparição tem os seus. Mudar uma não muda a outra | RN-28 |
| Obrigatório para salvar | Cada aparição precisa de 1 série válida | RN-62 |
| Ordem | Cada aparição tem a sua posição, e as duas não precisam ficar juntas | RN-64 |
| Remover | Tira só aquela aparição | RN-64 |
| Descanso no treino | Usa o tempo da aparição em que a série foi concluída | RN-41 |
| Atualizar a rotina ao finalizar | A mudança vale só para a aparição alterada | RN-43 |
| Recorde | É um só por exercício: a maior carga entre todas as aparições | RN-54 |
| Gráficos | O exercício é um só: Peso usa a maior carga do dia. Repetições, Volume e séries por grupo somam as aparições | RN-55, RN-57 |

A segunda vez é adicionada como diz a RN-72. Ainda sem definição: de qual aparição vem a "última vez" ([DA-34](duvidas.md)) e como fica a sugestão de carga (DA-35).

### O que conta como treino feito

| Situação do treino | Feito? | Ao excluir |
|---|---|---|
| Criado, editado, reordenado ou arquivado, sem nenhuma sessão | Não | Apaga |
| Está no ciclo atual ou foi pulado, sem nenhuma sessão | Não | Apaga |
| Só tem sessões descartadas | Não | Apaga |
| Tem pelo menos uma sessão finalizada | Sim | Arquiva |
| Nasceu de um treino livre finalizado (RN-46) | Sim | Arquiva |

A sessão descartada não conta como feita pelo mesmo motivo que não conta para a meta (RN-51). Treino em andamento está na [DA-36](duvidas.md).

## Ciclo (etapas 5 e 6)

| Nº | Regra | Origem |
|---|---|---|
| RN-29 | O próximo treino é a primeira rotina da sequência ainda não feita no ciclo. Faltar um dia não muda nada. | D |
| RN-30 | O usuário pode adiantar qualquer rotina. A que era a próxima continua sendo a próxima. | D |
| RN-31 | Pular tira a rotina só do ciclo atual. | D |
| RN-32 | Repetir uma rotina já feita no ciclo, ou fazer um treino livre, entra no histórico sem mexer na fila. | D |
| RN-33 | Quando não resta rotina pendente, começa um novo ciclo pela primeira da sequência. | P |

Exemplo com a sequência Peito e tríceps → Costas e bíceps → Perna → Ombro:

| Treino feito | Próximo |
|---|---|
| Peito e tríceps | Costas e bíceps |
| Perna (adiantado) | Costas e bíceps |
| Costas e bíceps | Ombro |
| Ombro | Peito e tríceps, em novo ciclo |

## Séries e carga (etapa 5)

| Nº | Regra | Origem |
|---|---|---|
| RN-34 | A série é de aquecimento ou válida, e isso é marcado dentro do card do exercício. Só as válidas contam para recordes e gráficos. | D |
| RN-35 | Cada série mostra o que foi feito da última vez (**D**). Kg e reps já vêm preenchidos com a última vez **naquele exercício**, mesmo que em outra rotina (**P**). | D/P |
| RN-36 | Ao finalizar, séries não marcadas são ignoradas. | D |
| RN-37 | Quando **todas** as séries válidas chegam a 12 reps ou mais, o app mostra "Hora de subir a carga". Não diz quantos kg e nunca sugere diminuir (**D**). O 12 é o padrão e pode ser mudado no Perfil (**D**). O app nunca muda a carga sozinho (**P**). | D/P |
| RN-38 | O app não impõe faixa de repetições. | D |

Exemplos da RN-37, com o padrão 12: 12/12/12 sugere; 13/12/12 sugere; 12/12/11 não sugere. Aquecimento com 8 reps não impede a sugestão.

## Treino em andamento (etapa 5)

| Nº | Regra | Origem |
|---|---|---|
| RN-39 | Só existe um treino em andamento por vez, e ele continua lá se o app fechar. | D |
| RN-40 | Iniciar um treino com outro aberto pede para continuar, finalizar ou descartar o atual. | D |
| RN-41 | O descanso começa sozinho ao concluir uma série. | D |
| RN-42 | Não existe troca de exercício por "aparelho ocupado". | D |
| RN-43 | Se exercícios ou séries mudaram durante o treino, ao finalizar o app pergunta se atualiza a rotina. | D |
| RN-44 | Após 1 hora, o app pergunta se o treino terminou (**D**). A hora conta desde a última série marcada, e a pergunta chega por notificação, com "Finalizar" e "Ainda estou treinando". Ao finalizar por ela, a duração vai só até a última série feita (**P**). | D/P |
| RN-45 | Ao finalizar aparece o resumo: duração, volume, recordes e onde subir a carga. | D |
| RN-46 | O treino livre começa vazio e, ao finalizar, pode ser salvo como rotina (**D**). Conta para histórico, recordes, gráficos e meta. Se virar rotina, entra no fim da sequência, já feita no ciclo atual (**P**). | D/P |

## Início, semana e meta (etapa 6)

| Nº | Regra | Origem |
|---|---|---|
| RN-47 | O Início mostra o treino em andamento, com Continuar. Se não houver, mostra o próximo, com Iniciar, Escolher outro e Pular. Mostra também o último treino e o contador da semana. | D |
| RN-48 | Sem nenhuma rotina, o Início mostra um único botão: "Criar meu primeiro treino". | D |
| RN-49 | Existe meta semanal de treinos (**D**), de 1 a 7, que pode ser mudada quando o usuário quiser (**P**). | D/P |
| RN-50 | A semana vai de segunda a domingo, no fuso do aparelho. | P |
| RN-51 | Todo treino finalizado conta para a meta, inclusive livre ou repetido. Descartado não conta. Passar da meta aparece normalmente, como "5 de 4". | P |
| RN-52 | Mudar a meta vale da semana atual em diante e não altera as anteriores. | P |

## Histórico e evolução (etapa 7)

| Nº | Regra | Origem |
|---|---|---|
| RN-53 | O histórico lista as sessões por data. Dá para abrir e corrigir uma antiga, e recordes e gráficos são recalculados. | D |
| RN-54 | Recorde é a maior carga por exercício, sem contar aquecimento. | D |
| RN-55 | Os gráficos ficam em abas. Por exercício: Peso, Repetições e Volume (**D**), e Força estimada (**P**). Peso é a maior carga do dia, Repetições é o total e Volume é kg x reps (**P**). | D/P |
| RN-56 | Exercício de tempo mostra só a aba Tempo. | P |
| RN-57 | Gráficos gerais: treinos por semana, séries por grupo e volume total. | P |
| RN-58 | Todos os gráficos têm filtro de 1, 3 e 6 meses ou tudo. | P |

## Perfil e backup (etapa 8)

| Nº | Regra | Origem |
|---|---|---|
| RN-59 | O Perfil tem os dados do usuário, descanso padrão, reps para sugerir carga, backup e Sair (**D**), além da meta semanal (**P**). | D/P |
| RN-60 | O usuário pode exportar e importar um arquivo de backup, para não perder os treinos ao trocar de celular. | D |
