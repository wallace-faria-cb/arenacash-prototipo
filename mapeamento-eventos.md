# Mapeamento de Eventos — Primeira Aplicação em 3 Passos
**Iniciativa:** Primeira Aplicação em 3 Passos · Squad Ativação · Q2 2026
**Guia de referência:** Guia de Eventos ArenaCash v1.0
**Telas mapeadas:** Perfil & Valor · Produto Sugerido · Confirmação + Modal de Sucesso
**Status:** Pendente de revisão com Engenharia e Dados

---

## Contexto

Wizard de 3 passos para levar novos usuários ao primeiro investimento. O usuário declara o perfil de risco e o valor, recebe uma sugestão personalizada e confirma a aplicação sem sair do fluxo. Os eventos abaixo cobrem toda a jornada — do início até o sucesso — e permitem montar o funil completo de ativação.

---

## Tela 1 — Perfil & Valor (`risk_profile_screen`)

| Nome do Evento | Propriedades | Gatilho | Tela | Pergunta que responde | Status |
|---|---|---|---|---|---|
| `risk_profile_screen` | `user_id`, `account_age_days`, `entry_point` | Usuário chega na tela de perfil de risco (Passo 1 de 3) | Perfil & Valor | Qual % de novos usuários inicia o wizard? Há abandono antes mesmo de chegar aqui? | Pendente |
| `risk_profile_selected` | `user_id`, `risk_level` (conservador / moderado / arrojado), `previous_selection` | Usuário toca em um dos 3 cards de perfil | Perfil & Valor | Qual perfil de risco é mais escolhido? Usuários trocam de opção antes de avançar? | Pendente |
| `investment_amount_entered` | `user_id`, `amount_brl`, `risk_level` | Usuário edita o campo de valor e sai do campo (blur) | Perfil & Valor | Qual é a distribuição do valor pretendido de investimento? | Pendente |
| `amount_validation_error` | `user_id`, `amount_brl`, `error_type` (below_minimum / above_balance) | Sistema exibe erro de validação no campo de valor | Perfil & Valor | Qual % de usuários tenta um valor inválido? O mínimo de R$100 é uma barreira? | Pendente |
| `risk_profile_submitted` | `user_id`, `risk_level`, `amount_brl`, `step_number` | Usuário toca em "Ver sugestões" | Perfil & Valor | Qual a taxa de conclusão do Passo 1? Qual combinação perfil + valor é mais comum? | Pendente |
| `bottom_nav_click` | `user_id`, `tab_name`, `from_screen` | Usuário toca em qualquer aba da nav inferior durante o fluxo | Perfil & Valor | Quantos usuários abandonam o wizard pela nav antes de concluir o Passo 1? | Pendente |

---

## Tela 2 — Produto Sugerido (`recommendation_screen`)

| Nome do Evento | Propriedades | Gatilho | Tela | Pergunta que responde | Status |
|---|---|---|---|---|---|
| `recommendation_screen` | `user_id`, `risk_level`, `amount_brl`, `assets_shown`, `recommended_asset_id` | Usuário chega na tela de produto sugerido (Passo 2 de 3) | Produto Sugerido | Qual % dos usuários que completam o Passo 1 chegam às sugestões? | Pendente |
| `product_card_click` | `user_id`, `asset_id`, `asset_type` (CDB / LCI / Tesouro), `asset_name`, `position_in_list` (1 = recomendado, 2 = LCI, 3 = Tesouro), `is_recommended` | Usuário toca em qualquer card de produto — principal ou alternativo | Produto Sugerido | Usuários exploram as alternativas ou vão direto ao recomendado? Qual produto alternativo gera mais interesse? | Pendente |
| `investir_click` | `user_id`, `asset_id`, `asset_type`, `asset_name`, `amount_brl`, `risk_level`, `is_recommended_product` | Usuário toca no CTA "Investir em CDB" | Produto Sugerido | Qual a taxa de clique no CTA principal? O produto recomendado é o escolhido na maioria dos casos? | Pendente |
| `recommendation_back_click` | `user_id`, `risk_level`, `amount_brl`, `time_on_screen_s` | Usuário toca no botão voltar (app bar) | Produto Sugerido | Qual % retorna para editar perfil/valor após ver a sugestão? Isso indica insatisfação com a recomendação? | Pendente |

---

## Tela 3 — Confirmação (`investment_confirm_screen`)

| Nome do Evento | Propriedades | Gatilho | Tela | Pergunta que responde | Status |
|---|---|---|---|---|---|
| `investment_confirm_screen` | `user_id`, `asset_id`, `asset_type`, `asset_name`, `amount_brl`, `risk_level`, `estimated_return_brl` | Usuário chega na tela de revisão (Passo 3 de 3) | Confirmação | Qual a taxa de chegada na etapa final? Existe drop entre sugestão e confirmação? | Pendente |
| `investment_confirmed` | `user_id`, `asset_id`, `asset_type`, `asset_name`, `amount_brl`, `risk_level`, `estimated_return_brl`, `has_used_guide` | Usuário toca em "Confirmar R$ 500,00" | Confirmação | Qual a taxa de conversão final do wizard? O wizard aumentou a conversão vs. investimento direto? | Pendente |
| `investment_edit_click` | `user_id`, `asset_id`, `amount_brl`, `time_on_screen_s` | Usuário toca em "Voltar e editar" | Confirmação | Qual % desiste na última etapa? O resumo gera dúvidas que levam ao abandono? | Pendente |
| `confirmation_back_click` | `user_id`, `asset_id`, `amount_brl` | Usuário toca no botão voltar (app bar) | Confirmação | Quantos usuários saem pelo app bar vs. pelo botão "Voltar e editar"? | Pendente |

---

## Modal de Sucesso (`investment_success_screen`)

| Nome do Evento | Propriedades | Gatilho | Tela | Pergunta que responde | Status |
|---|---|---|---|---|---|
| `investment_success_screen` | `user_id`, `asset_id`, `asset_type`, `amount_brl`, `estimated_return_brl`, `investment_success` | Modal de confirmação é exibido após a aplicação ser registrada | Modal Sucesso | Qual o volume de primeiros investimentos realizados via wizard por dia/semana? | Pendente |
| `nova_aplicacao_click` | `user_id`, `previous_asset_id`, `previous_amount_brl` | Usuário toca em "Nova aplicação" | Modal Sucesso | Qual % volta imediatamente para um segundo investimento? | Pendente |
| `ver_carteira_click` | `user_id`, `amount_brl` | Usuário toca em "Ver minha carteira" | Modal Sucesso | Qual % vai direto para a carteira após o primeiro investimento? Isso indica engajamento pós-ativação? | Pendente |

---

## Funil de Conversão

| Evento | Etapa | Observação |
|---|---|---|
| `risk_profile_screen` | Topo do funil — 100% | Denominador do funil de ativação |
| `risk_profile_submitted` | Passo 1 concluído | Queda aqui → perfil ou valor é a barreira |
| `recommendation_screen` | Passo 2 visualizado | Queda aqui → problema técnico ou lentidão |
| `investir_click` | Intenção de investir | Queda aqui → sugestão não convenceu |
| `investment_confirm_screen` | Passo 3 visualizado | Queda aqui → etapa de confirmação gera fricção |
| `investment_confirmed` | Conversão | Métrica primária da iniciativa |
| `investment_success_screen` | Aplicação concluída | Queda aqui → erro de backend (monitorar) |

---

## Notas de implementação

- **`has_used_guide`** no evento `investment_confirmed` é crítica: permite comparar conversão do wizard vs. investimento direto mesmo quando os fluxos se juntam.
- **`entry_point`** em `risk_profile_screen` deve distinguir: `home_cta`, `onboarding`, `nav_investir` — essencial para entender de onde chegam os usuários.
- **`time_on_screen_s`** em `investment_edit_click` e `confirmation_back_click` ajuda a identificar se a saída foi por dúvida (tempo alto) ou por erro de navegação (tempo baixo).
- **`amount_validation_error`** pode revelar se o mínimo de R$100 é uma barreira real para o público-alvo.
- Eventos de `bottom_nav_click` durante o wizard indicam abandono — cruzar com `step_number` para saber onde o funil vaza mais.

---

*Gerado em 2026-04-25 · Guia de Eventos ArenaCash v1.0*
