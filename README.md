# residencia-vatuva-wiki

Wiki.js instance for Residência Vatuva.

## Prerequisites

- **Node.js** v18+
- **PostgreSQL** 9.5+

## Setup

The Wiki.js files live in the `wiki/` directory. The PostgreSQL database is configured as:

| Setting  | Value     |
|----------|-----------|
| Host     | localhost |
| Port     | 5432      |
| User     | wikijs    |
| Password | wikijs    |
| Database | wiki      |

Configuration file: `wiki/config.yml`

## Running

```bash
./start.sh
```

Or manually:

```bash
cd wiki && node server
```

Wiki.js will be available at **http://localhost:8080**.

Swagger API docs: **http://localhost:8080/api/docs**

On first launch, you'll be guided through the setup wizard to create your admin account.

## Só de leitura

A wiki está a ser substituída pelos documentos da Residência (Epic 98): as páginas podem ser lidas, mas não alteradas, nem por administradores. Para a reabrir, põe `WIKI_READ_ONLY=false` no `.env` da raiz e reinicia com `pm2 restart wiki`.
