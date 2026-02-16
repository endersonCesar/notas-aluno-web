# Boletim App

Sistema de lançamento de notas para alunos desenvolvido com Angular 20.

##  Pré-requisitos

- Node.js 20+ e npm
- Backend Spring Boot rodando em `http://localhost:8081`
- Docker (opcional, apenas para rodar via container)

##  Rodar em Desenvolvimento

```bash

npm install

npm start
```

Acesse: **http://localhost:4200**

##  Rodar com Docker

```bash

docker-compose up --build

docker-compose down
```

Acesse: **http://localhost:4200**

**Nota:** O backend Spring Boot deve estar rodando em `http://localhost:8081`

##  Comandos Úteis

```bash
npm run build

docker-compose logs -f


docker-compose build --no-cache
docker-compose up
```


##  Funcionalidades

-  Listagem de alunos e avaliações
-  Lançamento de notas (0-10, máximo 2 casas decimais)
-  Cálculo automático de média ponderada
-  Validação de notas em tempo real
-  Alertas customizados
-  Desabilita botão salvar quando há notas inválidas

##  API Backend

O frontend se conecta ao backend Spring Boot:

- **GET** `/api/boletim` - Busca alunos, avaliações e notas
- **POST** `/api/boletim` - Salva notas

##  Tecnologias

- Angular 20
- TypeScript
- Docker + Nginx (produção)
- HttpClient para comunicação com API
