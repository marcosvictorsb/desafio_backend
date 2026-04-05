# Script de demonstração — Fluxo completo de pedido

Sequência de chamadas `curl` para provar o ciclo completo:
**login → criar produto → criar pedido → confirmar estoque intacto → concluir pedido → confirmar estoque debitado**

> Pré-requisito: API rodando em `http://localhost:3000` (local ou via `docker compose up`).

---

## 1. Login — obter token JWT

```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}' | jq .
```

Resposta esperada:
```json
{ "access_token": "<seu-token-aqui>" }
```

Exporte o token para as próximas chamadas:
```bash
TOKEN="<cole-o-access_token-aqui>"
```

---

## 2. Criar produto com estoque

```bash
curl -s -X POST http://localhost:3000/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Teclado Mecânico",
    "category": "Periféricos",
    "description": "Switch blue, ABNT2",
    "price": 350.00,
    "stock": 5
  }' | jq .
```

Anote o `id` retornado — vamos chamá-lo de `PRODUCT_ID`:
```bash
PRODUCT_ID=1
```

---

## 3. Criar pedido — estoque validado, mas não debitado

```bash
curl -s -X POST http://localhost:3000/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"products\": [
      { \"id_product\": $PRODUCT_ID, \"amount\": 2 }
    ]
  }" | jq .
```

O pedido é criado com `status: pending`. Anote o `id` do pedido:
```bash
ORDER_ID=1
```

---

## 4. Confirmar que o estoque ainda não foi debitado

```bash
curl -s http://localhost:3000/products/$PRODUCT_ID \
  -H "Authorization: Bearer $TOKEN" | jq .stock
```

Resultado esperado: **`5`** (estoque intacto após criação do pedido).

---

## 5. Tentar criar pedido com quantidade maior do que o estoque (deve falhar)

```bash
curl -s -X POST http://localhost:3000/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"products\": [
      { \"id_product\": $PRODUCT_ID, \"amount\": 99 }
    ]
  }" | jq .
```

Resultado esperado: HTTP 400 — estoque insuficiente.

---

## 6. Concluir o pedido — estoque é debitado aqui

```bash
curl -s -X PATCH http://localhost:3000/orders/$ORDER_ID/complete \
  -H "Authorization: Bearer $TOKEN" | jq .status
```

Resultado esperado: **`"completed"`**

---

## 7. Confirmar que o estoque foi debitado

```bash
curl -s http://localhost:3000/products/$PRODUCT_ID \
  -H "Authorization: Bearer $TOKEN" | jq .stock
```

Resultado esperado: **`3`** (5 - 2 = 3).

---

## 8. Tentar concluir o mesmo pedido novamente (deve falhar)

```bash
curl -s -X PATCH http://localhost:3000/orders/$ORDER_ID/complete \
  -H "Authorization: Bearer $TOKEN" | jq .
```

Resultado esperado: HTTP 400 — transição de status inválida.

---

## Fluxo de cancelamento (alternativo ao passo 6)

Para demonstrar o cancelamento, use um pedido diferente com status `pending`:

```bash
# Criar novo pedido
curl -s -X POST http://localhost:3000/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"products\": [{\"id_product\": $PRODUCT_ID, \"amount\": 1}]}" | jq .id

# Cancelar
curl -s -X PATCH http://localhost:3000/orders/<novo-order-id>/cancel \
  -H "Authorization: Bearer $TOKEN" | jq .status
# Esperado: "cancelled"

# Verificar que estoque não mudou (cancelamento não debita)
curl -s http://localhost:3000/products/$PRODUCT_ID \
  -H "Authorization: Bearer $TOKEN" | jq .stock
# Esperado: mesmo valor de antes
```
