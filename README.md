# Desafio Backend

API REST desenvolvida com **NestJS**, **TypeORM** e **PostgreSQL** para gerenciamento de produtos e pedidos, com autenticação JWT.

---

## Tecnologias

- Node.js 20 / NestJS 11
- TypeORM 0.3 + PostgreSQL 15
- Swagger (`/docs`)
- JWT via `@nestjs/jwt` + `passport-jwt`
- Docker + Docker Compose

---

## Setup local

### Pré-requisitos

- Node.js 20+
- PostgreSQL rodando localmente (ou usar Docker — veja abaixo)

### Passos

```bash
# 1. Instalar dependências
npm install

# 2. Copiar e preencher variáveis de ambiente
cp .env.example .env

# 3. Subir a API em modo watch
npm run start:dev
```

A API ficará disponível em `http://localhost:3000`.  
A documentação Swagger estará em `http://localhost:3000/docs`.

---

## Setup com Docker

```bash
# Sobe o banco PostgreSQL e a API juntos
docker compose up
```

O `docker-compose.yml` já configura o banco com as credenciais padrão do `.env.example`.  
A API é exposta na porta `3000` e o banco na porta `5433` (para não conflitar com instâncias locais).

---

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste conforme necessário:

| Variável        | Descrição                              | Padrão                    |
|-----------------|----------------------------------------|---------------------------|
| `PORT`          | Porta em que a API sobe                | `3000`                    |
| `DB_HOST`       | Host do PostgreSQL                     | `localhost`               |
| `DB_PORT`       | Porta do PostgreSQL                    | `5432`                    |
| `DB_USERNAME`   | Usuário do banco                       | `postgres`                |
| `DB_PASSWORD`   | Senha do banco                         | `postgres`                |
| `DB_DATABASE`   | Nome do banco                          | `orders_db`               |
| `JWT_SECRET`    | Chave secreta para assinar tokens JWT  | `chave_secreta_para_jwt`  |
| `JWT_EXPIRES_IN`| Tempo de expiração do token            | `1d`                      |
| `NODE_ENV`      | Ambiente (`development` habilita sync) | `development`             |

> **Atenção:** em `NODE_ENV=development` o TypeORM usa `synchronize: true`, criando as tabelas automaticamente. Não use isso em produção.

---

## Autenticação no Swagger

Todos os endpoints (exceto `POST /auth/login`) exigem token JWT.

1. Acesse `http://localhost:3000/docs`
2. Faça `POST /auth/login` com as credenciais:
   ```json
   { "username": "admin", "password": "admin123" }
   ```
3. Copie o valor de `access_token` da resposta
4. Clique no botão **Authorize** (canto superior direito do Swagger)
5. Cole o token no campo `bearerAuth` e confirme

---

## Fluxo de pedidos

Um pedido percorre os seguintes estados:

```
pending → completed
pending → cancelled
```

| Transição                        | Regra                                                                 |
|----------------------------------|-----------------------------------------------------------------------|
| `POST /orders`                   | Cria o pedido com status `pending`; valida estoque e exige produto ativo, mas não debita |
| `PATCH /orders/:id/complete`     | Debita o estoque de cada produto; exige produto ativo e só funciona se o pedido for `pending` |
| `PATCH /orders/:id/cancel`       | Cancela o pedido; só funciona se o pedido for `pending`               |

> Pedidos `completed` ou `cancelled` não podem mudar de status.

### Regras de produto ativo

- `DELETE /products/:id` realiza **inativação lógica** (`is_active = false`), preservando histórico de pedidos.
- Produtos inativos não aparecem em listagem e busca de produto.
- `PATCH /products/:id/activate` reativa um produto inativo.

---

## Melhorias além do escopo mínimo

### 1) Gestão de ciclo de vida de pedidos

- Implementação de conclusão de pedido (`PATCH /orders/:id/complete`).
- Implementação de cancelamento de pedido (`PATCH /orders/:id/cancel`).
- Validação de transições de status para evitar mudanças inválidas.

### 2) Regras de estoque reforçadas

- Validação de disponibilidade de estoque no momento da criação do pedido.
- Baixa de estoque somente na conclusão do pedido.
- Revalidação de estoque na conclusão para evitar inconsistência.

### 3) Governança de produtos ativos/inativos

- Exclusão lógica de produto para preservar histórico de pedidos.
- Filtros de listagem e busca retornando apenas produtos ativos.
- Criação e conclusão de pedidos bloqueadas para produtos inativos.
- Rota específica de reativação de produto.

### 4) Observabilidade e rastreabilidade

- Middleware global de log HTTP.
- Correlation/request id por requisição para facilitar rastreio.

### 5) Segurança e documentação

- Proteção dos endpoints com JWT (exceto login).
- Swagger configurado com autenticação e regras de negócio documentadas.

### 6) Qualidade e testes

- Suíte de testes unitários para módulos de products, orders, auth e common.
- Cobertura de cenários críticos de negócio (estoque, status e ativo/inativo).

---

## Testes

```bash
# Testes unitários
npm run test

# Testes unitários com cobertura
npm run test:cov

# Testes e2e
npm run test:e2e
```
