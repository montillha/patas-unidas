# 🐾 Patas Unidas

Sistema de adoção de animais que conecta **ONGs** e **tutores**, facilitando o processo de cadastro, busca e adoção de pets de forma organizada e segura.

## 🎯 Objetivo

Oferecer uma plataforma onde ONGs possam cadastrar seus animais disponíveis para adoção e tutores possam encontrar, filtrar e adotar pets de acordo com suas preferências e condições, cobrindo todo o fluxo: do cadastro até o pedido de adoção aprovado pela ONG.

## 🔄 Fluxo Geral do Sistema

1. ONGs se cadastram, definem seus requisitos para adoção e cadastram seus animais.
2. Tutores se cadastram, definem preferências e descrevem sua casa e rotina para avaliação.
3. Tutores filtram pets por localização e características e veem os que combinam com eles.
4. Tutores favoritam pets de interesse (match).
5. O sistema verifica se o tutor atende aos requisitos da ONG responsável pelo pet.
6. Quem atende pode pedir a adoção. A ONG aprova ou recusa; ao aprovar, o pet é marcado como adotado e sai da lista de disponíveis.

## ⚙️ Funcionalidades (Pacotes de Trabalho)

### 1. Cadastros institucionais
- **1.1 – Cadastro de ONGs**: cadastro, edição e exclusão da ONG.
- **1.2 – Descrição dos animais presentes**: página da ONG com os pets disponíveis (e os já adotados, só para a própria ONG).

### 2. Cadastro de Pets
- **2.1 – Cadastro de Pets**: cadastro com até 2 fotos, edição, exclusão e status `disponivel`/`adotado`.
- **2.2 – Descrição do respectivo pet**: página de detalhes do pet.

### 3. Cadastro de Usuários/Tutores
- **3.1 – Cadastro de tutores/usuários**: cadastro, edição e exclusão do perfil.
- **3.2 – Preferências do usuário**: espécies, portes, faixa de idade e raça. São usadas na seção **"Combina com você"** da tela de pets.
- **3.3 – Descrição do usuário**: moradia, quintal, outros animais, renda e horas em casa. É comparada com os requisitos da ONG.

### 4. Busca e Filtros
- **4.1 – Filtros**: estado, cidade, espécie, porte e faixa de idade, aplicados no backend. A listagem mostra só pets disponíveis por padrão.

### 5. Processo de Adoção
- **5.1 – Favoritar um pet**: coração nos cards e na página do pet, página "Meus favoritos" e sugestões a partir das preferências.
- **5.2 – Verificação de requisitos**: a ONG define o que exige (não aceita apartamento, exige quintal, não aceita outros animais, exige renda, mínimo de horas em casa). A página do pet mostra ao tutor o que ele atende, o que não atende e o que falta informar.
- **5.3 – Adoção**: pedido de adoção (só para quem atende aos requisitos, validado no backend), aprovação ou recusa pela ONG, pet marcado como adotado e os demais pedidos recusados automaticamente.

### Fora do escopo
App nativo, certificado/documento de adoção e processo formal de adoção, integrações externas e gestão interna das ONGs. O sistema registra o pedido e a decisão da ONG, mas não gera documento.

### 📘 Treinamento
O [guia de uso](docs/guia-de-uso.md) explica o sistema para tutores e ONGs e traz um roteiro de validação dos critérios de aceitação.

## 🧱 Stack

- **Frontend:** React 18 + Vite, react-router-dom, axios, Zod + react-hook-form, vitest.
- **Backend:** Node.js + Express, `pg` (PostgreSQL 16), JWT em cookie httpOnly, bcrypt, multer.
- **Banco:** migrations SQL em `backend/src/db/migrations/` (001 a 009), aplicadas automaticamente ao subir o container.
- **Deploy:** uma imagem Docker (build do React servido pelo Express) + Postgres via `docker compose`.

> O plano do projeto previa JavaScript + Local Storage. A implementação continua em JavaScript, mas guarda os dados em PostgreSQL: assim ONGs e tutores em máquinas diferentes veem os mesmos pets e pedidos, o que o Local Storage (restrito a um navegador) não permite.

## ▶️ Como rodar

```bash
# 1. Variáveis de ambiente (preencha JWT_SECRET)
cp .env.example .env

# 2. Sobe app + banco em http://localhost:3000 (as migrations rodam sozinhas)
docker compose up --build
```

Desenvolvimento sem Docker para o app (o banco pode continuar no compose: `docker compose up db`).
Copie `backend/.env.example` para `backend/.env`, troque `DB_HOST=db` por `DB_HOST=localhost` e
preencha `JWT_SECRET`:

```bash
cd backend && npm install && npm run migrate && npm run dev   # API em :3000
cd frontend && npm install && npm run dev                     # front em :5173, com proxy para /api
```

Testes:

```bash
cd backend && npm test    # node --test (services com repositories simulados)
cd frontend && npm test   # vitest (schemas e utilitários)
```

## 🔌 API

Todas as rotas ficam sob `/api`. 🔒 = exige login (cookie), com o tipo de conta indicado.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/login` · `/auth/logout` | Entrar e sair |
| GET | `/auth/me` | Conta e perfil logados |
| GET | `/estados` | Estados (IBGE, com lista local de reserva) |
| POST | `/ongs` | Cadastrar ONG |
| GET | `/ongs` · `/ongs/:id` | Listar e detalhar ONGs (o detalhe inclui `requisitos`) |
| PUT | `/ongs/:id` 🔒 ONG | Editar perfil e requisitos da própria ONG |
| DELETE | `/ongs/:id` 🔒 ONG | Excluir a própria ONG (com pets, fotos, favoritos e pedidos) |
| GET | `/pets` | Listar pets. Filtros: `estado`, `cidade`, `especie`, `porte`, `idade_min`, `idade_max`, `ong_id`, `status` (`disponivel` por padrão, `adotado` ou `todos`) |
| GET | `/pets/:id` · `/pets/:id/fotos/:fotoId` | Detalhe e fotos do pet |
| GET | `/pets/:id/requisitos` | Requisitos da ONG do pet; para tutor logado, cada um vem avaliado |
| POST · PUT · DELETE | `/pets` · `/pets/:id` 🔒 ONG | Cadastrar, editar e excluir pets da própria ONG |
| PATCH | `/pets/:id/status` 🔒 ONG | Marcar como adotado (recusa os pedidos pendentes) ou disponível |
| POST | `/usuarios` | Cadastrar tutor |
| PUT · DELETE | `/usuarios/:id` 🔒 tutor | Editar ou excluir o próprio perfil |
| GET | `/usuarios/me/sugestoes` 🔒 tutor | Pets disponíveis que combinam com as preferências |
| GET | `/usuarios/me/favoritos` 🔒 tutor | Pets favoritados |
| POST · DELETE | `/usuarios/me/favoritos/:petId` 🔒 tutor | Favoritar e desfavoritar |
| POST | `/adocoes` 🔒 tutor | Pedir adoção (`pet_id`, `mensagem`); recusado se não atender aos requisitos |
| GET | `/adocoes` 🔒 tutor/ONG | Pedidos do tutor ou dos pets da ONG. Filtros: `pet_id`, `status` |
| PATCH | `/adocoes/:id` 🔒 ONG | Decidir: `status` = `aprovada` ou `recusada` |
| DELETE | `/adocoes/:id` 🔒 tutor | Cancelar o próprio pedido pendente |

## 🗂️ Estrutura

Backend em camadas (`route → controller → service → repository`, com as entidades documentadas em
`models/`) e frontend em `components / pages / routes / services / schemas`. Os detalhes e as
convenções estão no [`CLAUDE.md`](CLAUDE.md).
