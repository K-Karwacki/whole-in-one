# Whole in One

Whole in One is a golf club management app. Platform admins register clubs and
their owners, owners add staff, and club teams manage products.

## Start with Docker Compose

Install Docker with the `docker compose` plugin. Run the commands below from the
repository root.

1. Copy [`.env.example`](./.env.example) to `.env` if you don't already have one:

   ```bash
   cp .env.example .env
   ```

   Set `NEXTAUTH_SECRET` in `.env` to the output of `openssl rand -base64 32`.
   Keep the file out of version control. The default `NEXTAUTH_URL` is
   `http://localhost:3000`.

2. Build and start the app:

   ```bash
   docker compose up --build --detach app
   ```

   Compose starts PostgreSQL and applies pending migrations before launching the
   app at [http://localhost:3000](http://localhost:3000).

## Create the first admin

Run this once in an interactive terminal:

```bash
docker compose run --rm --build admin-bootstrap
```

Enter the admin email, a strong password, and the password confirmation. The
command refuses to run if a platform admin already exists, and it won't overwrite
or promote an existing user.

1. Sign in at [http://localhost:3000/signin](http://localhost:3000/signin)
   with the new credentials.
2. Open [Clubs](http://localhost:3000/admin/clubs) to register a club and create its
   owner account. [Users](http://localhost:3000/admin/users) lists platform users.
3. Sign in as the owner to open the [club dashboard](http://localhost:3000/dashboard).
   Owners can add staff; owners and staff can manage [products](http://localhost:3000/products).

## Database migrations

After editing [`prisma/schema.prisma`](./prisma/schema.prisma), create a migration
and apply it to the local development database:

```bash
docker compose run --rm --build migrate-dev npm run db:migrate -- --name your_migration_name
```

To generate the SQL without applying the new migration, add `--create-only` after
the migration name. Review the SQL and commit the schema and migration together.
To apply existing migrations without creating a new one, run:

```bash
docker compose run --rm --build migrate
```

`migrate-dev` is for local development only. Don't accept a database reset if you
need to keep the data. After changing the schema, rebuild the Compose app with
`docker compose up --build --detach app` to pick up the updated Prisma client.

## Develop on the host

Use Node.js 24 and npm. Keep the `.env` from setup, including the example's
`DATABASE_URL` pointing at `localhost:5432` when using the Compose database. The
`db` hostname is only for containers on the Compose network.

If the Compose app is running, use `docker compose stop app` to free port 3000.

```bash
docker compose up --detach --wait db
npm ci
npm run db:deploy
npm run dev
```

If you haven't created an admin yet, run `npm run admin:bootstrap` in an
interactive terminal. The host and Compose app use the same database, so you
don't need to bootstrap twice. To create a migration from the host, use
`npm run db:migrate -- --name your_migration_name`. After a schema change, run
`npm run db:generate` and restart any running host dev server. Use `npm run lint`
and `npm run build` to check the project locally.

## Debug in VS Code

If your checkout includes [`compose.debug.yaml`](./compose.debug.yaml) and the
VS Code launch configuration, select **Docker: Debug Next.js** in **Run and
Debug**. It starts the Compose development stack with hot reload and attaches to
the Node.js inspector on `127.0.0.1:9229`. Use the **Docker: Stop debug stack**
task to stop it.

## Database tools

These tools use the same local PostgreSQL instance as the app and require the
support files under [`docker/`](./docker/):

| Tool | Start | Open |
| --- | --- | --- |
| pgAdmin | `docker compose up --detach pgadmin` | [localhost:5050](http://localhost:5050) |
| Prisma Studio | `docker compose up --build --detach prisma-studio` | [localhost:5555](http://localhost:5555) |

For pgAdmin, use the `PGADMIN_DEFAULT_EMAIL` and `PGADMIN_DEFAULT_PASSWORD`
values in [`.env.example`](./.env.example) unless you overrode them. Select the
**Whole in One** server. If prompted for the database password, use
`POSTGRES_PASSWORD` from [`compose.yaml`](./compose.yaml), not the pgAdmin login
password.

For host development, `npm run db:studio` opens Prisma Studio without a container.

## Optional product finder

Set `AI_BASE_URL` in `.env` to the base URL of a running OpenCLIP embedding
service. The app posts product photos to its `/embed` endpoint. The service
isn't started by this project. Leave the variable blank if you don't need photo
search. For the containerized app, use a URL reachable from inside the container:
`localhost` there refers to the app container, not your host.

## Check or stop the stack

```bash
docker compose ps --all
docker compose logs app db migrate
docker compose down
```

`docker compose down` keeps the database volume. The local configuration
publishes ports on loopback and uses development database credentials; it's not
a production deployment guide.