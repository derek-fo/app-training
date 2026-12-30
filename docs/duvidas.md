# Dúvidas em aberto

Só o dono decide. As sugestões são da Docs (**S**) e não valem como regra até ele responder. Depois da resposta, a decisão vai para [decisoes.md](decisoes.md), a regra para [regras.md](regras.md), e a dúvida é marcada aqui como resolvida.

**Nenhuma dúvida trava a etapa 4.**

## Etapa 4, sem travar

- **DA-40** Desmarcar na lista também pede confirmação quando só o descanso, a quantidade de séries ou o aquecimento mudou, sem kg, reps nem tempo? *Sugestão: sim. Até a resposta, pedir ou não pedir é aceito nesse caso.*
- **DA-43** O descanso pode ficar vazio ao salvar o treino? *Hoje não salva e pede o valor (C). Sugestão: manter assim, porque dá para usar 0.*

## Etapas 1 a 3.5

| Nº | Pergunta | Hoje no código (C) |
|---|---|---|
| DA-07 | Exercício com nome repetido deve ser bloqueado ou só avisado? | Só avisa e deixa salvar |
| DA-08 | Sair do formulário de exercício sem salvar deve pedir confirmação? | Não pede |
| DA-09 | Sair da conta deve pedir confirmação? | Não pede |
| DA-10 | Ocultar um exercício do catálogo deve pedir confirmação? | Não pede, e dá para restaurar |
| DA-11 | As fotos (9,3 MB) podem baixar nos dados móveis ou só no Wi-Fi? | Baixam em qualquer conexão |
| DA-12 | A busca com várias palavras deve achar em qualquer ordem, como "supino halteres"? | Procura o texto exato. A decisão de 30/12 não tratou disso |
| DA-42 | O nome de exercício próprio também tem limite de tamanho? *Sugestão: 60 letras, como o nome do treino.* | Sem limite |

## Etapa 5: treino em andamento

- **DA-13** Depois de "Ainda estou treinando", o app pergunta de novo após mais 1 hora? E se nenhuma série foi marcada, a hora conta do início?
- **DA-14** O que acontece ao finalizar sem nenhuma série marcada: descarta ou não deixa?
- **DA-15** Descartar uma sessão deixa a rotina como pendente no ciclo? *Sugestão: sim.*
- **DA-16** "Hora de subir a carga" vale para peso do corpo? E para exercício de tempo?
- **DA-17** O que é recorde em peso do corpo e em tempo? A RN-54 só define carga.
- **DA-18** No volume, dois halteres de 20 kg contam como 20 ou 40? E peso do corpo sem carga extra?
- **DA-19** O fim do descanso avisa com som, vibração ou notificação?
- **DA-20** Dá para mudar a ordem dos exercícios durante o treino? A proposta original citava isso junto do "aparelho ocupado", que foi recusado.
- **DA-34** Com o mesmo exercício duas vezes no treino, de onde vem a "última vez" de cada aparição (RN-35)? *Sugestão: a 1ª usa a 1ª da última sessão com o exercício, e a 2ª usa a 2ª. Se não houver 2ª, usa a última feita.*
- **DA-35** Com exercício repetido, "Hora de subir a carga" exige 12 reps nas séries válidas de todas as aparições juntas ou olha cada uma separada? *Sugestão: cada uma separada, porque a carga pode ser diferente.*
- **DA-36** Dá para excluir ou arquivar um treino que está em andamento? *Sugestão: não, só depois de finalizar ou descartar.*
- **DA-39** Se existe um rascunho de edição de um treino e, ao finalizar uma sessão, a rotina é atualizada (RN-43), o que acontece com o rascunho? *Sugestão: ao abrir a edição, avisar que o treino mudou depois do rascunho e deixar escolher entre os dois.*
- **DA-41** Os limites da RN-80 valem também para as séries registradas durante o treino? *Sugestão: sim, com o mesmo aviso.*

## Etapa 6: Início e meta

- **DA-21** Qual é a meta antes de o usuário escolher uma? *Hoje não há meta inicial (C).*
- **DA-22** Treino que passa da meia-noite conta no dia do início ou do fim? *Hoje conta no início (C).*

## Etapa 7: histórico e gráficos

- **DA-23** Dá para excluir uma sessão antiga, ou só corrigir? Excluir mudaria o ciclo?
- **DA-24** Se o grupo de um exercício próprio mudar, os gráficos antigos mudam junto? *A sessão não guarda o grupo, então mudariam (C).*
- **DA-25** Qual fórmula usar na força estimada? *Sugestão: Epley, kg x (1 + reps / 30), que bate com o exemplo já mostrado ao dono.*

## Etapa 8: Perfil e backup

- **DA-26** Importar um backup substitui tudo ou junta com o que existe?
- **DA-27** O arquivo de backup inclui a conta e a senha protegida, ou só os treinos?
- **DA-28** Dá para mudar nome, e-mail e senha no Perfil?
- **DA-44** O descanso padrão do Perfil também vai até 60 minutos? *Sugestão: sim. Se for maior, todo exercício adicionado já começa fora do limite da RN-80.*

## Antes de usar de verdade ou publicar

- **DA-29** O backup automático do Android deve continuar ligado? O projeto não define nada, e [o padrão é ligado](https://docs.expo.dev/versions/v58.0.0/config/app/#allowbackup): os dados do app instalado podem ir para o Google Drive do usuário. Isso convive com a RN-01?
- **DA-30** Quando passar do Expo Go para o app instalado? Os treinos registrados no Expo Go não devem passar sozinhos para ele (inferido, não testado). *Sugestão: não registrar treinos importantes antes do backup da etapa 8, ou instalar o app antes disso.* O teste PT-01, em [etapas.md](etapas.md), também espera o app instalado.
- **DA-31** Quais fotos vão substituir as atuais? Elas não têm licença livre confirmada e precisam ser trocadas antes de publicar o app ou prints.
- **DA-32** Qual será o nome definitivo do app?

## Resolvidas

| Nº | Resposta de 30/12/2026 | Virou |
|---|---|---|
| DA-01 | Sim, pergunta antes de descartar, só se algo mudou | RN-61 |
| DA-02 | Nome, 1 exercício e 1 série válida em cada um. Kg e reps podem ficar vazios | RN-62 |
| DA-03 | Sem resposta direta. O dono foi avisado de que, se não disser o contrário, são 3 séries válidas vazias (**P**) | RN-63 |
| DA-04 | Sim, o mesmo exercício pode se repetir no treino. A sugestão da Docs era não | RN-64 |
| DA-05 | Sim, o exercício continua nos treinos em que já está e some das novas escolhas | RN-65 |
| DA-06 | Sim para os dois: nunca feito é apagado com confirmação, e arquivado volta no fim da sequência | RN-66 a RN-68 |
| DA-33 | Na lista, tocar marca e desmarca. Para repetir, botão "Repetir exercício" no card, com a nova aparição no fim (**P**) | RN-72 |
| DA-37 | Sim, as mudanças da edição também ficam guardadas, igual ao treino novo. Abrir a edição daquele treino pergunta se quer continuar | RN-78 |
| DA-38 | Desmarcar exercício já preenchido ou repetido pede confirmação e remove todas as aparições | RN-79 |

**Detalhes da etapa 4 enviados em bloco.** O dono pediu para mudar só um: se o app fechar no meio da montagem, o treino novo não se perde (**D**, RN-69). Os outros sete e a DA-33 ficaram como propostas não contestadas (**P**, RN-70 a RN-77).
