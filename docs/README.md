# Documentação do app de treino

Fonte única das regras, do plano e das decisões. Se o código ou uma conversa disser algo diferente, vale o que está aqui até o dono mudar.

Base das regras: commit `3fca64c` da branch `feat/recriacao-app`. A situação das etapas vai até o commit `5a6ad48`, em 30/12/2026.

## O que ler

| Arquivo | Para quê |
|---|---|
| [regras.md](regras.md) | Como o app deve funcionar, em regras numeradas (RN-01...) |
| [etapas.md](etapas.md) | As 8 etapas, critérios de aceite (E4-01...) e situação |
| [duvidas.md](duvidas.md) | O que falta o dono decidir (DA-01...), por etapa, e o que já foi resolvido |
| [decisoes.md](decisoes.md) | O que foi decidido, quando e por quê |

**Desenvolvimento:** leia a etapa atual, as regras que ela cita e as dúvidas dela.
**Testes:** use os critérios da etapa e cite o número da regra ou do critério ao relatar um erro.

## Função de cada conversa

Por enquanto, o trabalho segue em esteira: **regras → desenvolvimento → testes**.

| Conversa | Faz | Não faz |
|---|---|---|
| **Docs** | Regras, plano, decisões e dúvidas, nesta pasta | Não altera código nem testa |
| **Desenvolvimento** (`feat/recriacao-app`) | Código do app | Não cria regra; o que faltar vira dúvida |
| **Testando** | Testa e relata erros | Não corrige código nem muda regra |

O dono decide as dúvidas, testa no celular pelo Expo Go e autoriza commit, push e PR.

## Origem de cada informação

| Marca | Significado |
|---|---|
| **D** | O dono pediu, respondeu ou confirmou |
| **P** | Proposta da Docs que o dono viu, ou usou em um prompt, e não contestou. Vale até ele mudar, mas não foi confirmada item por item |
| **R** | Resulta de regras já decididas. O dono não respondeu esse ponto diretamente |
| **C** | Só observado no código. Não é regra |
| **S** | Sugestão da Docs, ainda sem resposta. Não implementar antes da aprovação |

Os números RN, DA e de critérios não são reaproveitados. Regra que sair continua na lista, marcada como removida.

## Visão

**O que é:** app pessoal de musculação para montar treinos, registrar séries na academia e acompanhar a evolução. Os dados ficam no aparelho, sem servidor.

**Para quem:** por enquanto, um único usuário, o próprio dono. O foco é ser usado de verdade antes de crescer.

**Plataforma:** Android primeiro. O iPhone vem depois, então nada deve ser exclusivo do Android.

**Nome:** "Treino" é provisório. O dono escolhe o definitivo depois.

**Fora da V1:** personal/CREF, alunos, grupos de pessoas, ranking, chat, XP, CrossFit, Hyrox, login social, tema claro, foto em exercício próprio e troca por "aparelho ocupado".

## Termos

| Termo | Significado |
|---|---|
| **Rotina** | O modelo do treino: exercícios, séries e descanso. Na tela pode aparecer como "treino" |
| **Sessão** | O treino feito em um dia, com o que foi realizado |
| **Sequência** | A ordem das rotinas |
| **Ciclo** | Uma volta completa pela sequência |
| **Rascunho** | Montagem de treino novo, ou edição de um já salvo, que ainda não foi salva. Não é uma rotina |
| **Aparição** | Cada vez que um exercício entra no mesmo treino |
| **Treino livre** | Sessão que começa vazia, sem rotina |
| **Série válida** | Série que conta para recordes e gráficos; a de aquecimento não conta |
