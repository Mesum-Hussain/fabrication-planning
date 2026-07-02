# Fabrication Planning

A full-stack fabrication planning application for managing ISOs, spools, material stock, spool material requirements, and fabrication batches.

The application has:

- Angular frontend served by Nginx
- Spring Boot REST API
- PostgreSQL database
- Docker Compose setup for the full stack
- Seed data for a ready-to-use local environment

## Application URLs

After starting the stack, open:

- Frontend: `http://localhost:4200`
- Backend API: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- PostgreSQL: `localhost:5432`

## Login

The frontend uses a simple hardcoded login for this local project.

- Username: `admin`
- Password: `12345`

Logging out clears the browser session and redirects back to the login page.

## Features

- Dashboard with essential fabrication summary data
- ISO list and ISO detail pages
- Spool list and spool detail pages
- Material stock list with create, update, and delete actions
- Modal forms for material and spool material entry
- Batch generation from eligible pending spools
- Batch list and batch detail pages
- Search on list/detail pages
- Mobile-friendly navigation and modal layouts

## Tech Stack

### Frontend

- Angular 17
- Bootstrap 5
- Bootstrap Icons
- Bun for package management/build commands
- Nginx for the production container

### Backend

- Java 21
- Spring Boot 4
- Spring Web MVC
- Spring Data JPA
- PostgreSQL driver
- SpringDoc OpenAPI
- Maven

### Database

- PostgreSQL 16
- Schema and seed files in `db-init/`

## Run With Docker

From the project root:

```bash
docker compose up --build
```

To run in the background:

```bash
docker compose up -d --build
```

To stop the stack:

```bash
docker compose down
```

## Reset the Database

PostgreSQL initialization scripts run only when the Docker volume is first created. To reset the database and reload seed data:

```bash
docker compose down -v
docker compose up --build
```

## Database Seed Data

The seed data creates:

- 5 material stock records
- 5 ISOs
- 5 pending spools
- spool material requirements for the seeded spools

The main tables are:

- `material_stock`
- `isos`
- `spools`
- `spool_materials`
- `batches`
- `batch_spools`

## Project Structure

```text
.
├── backend/              Spring Boot API
├── db-init/              PostgreSQL schema and seed scripts used by Docker
├── frontend/             Angular frontend
├── database.sql          Standalone schema reference
├── docker-compose.yml    Full-stack Docker Compose setup
└── README.md
```

## Backend API

Base URL:

```text
http://localhost:8080/api
```

Primary resource paths:

- `/materials`
- `/isos`
- `/spools`
- `/batches`

Swagger UI is available at:

```text
http://localhost:8080/swagger-ui.html
```

## Local Development

The Docker setup is the recommended way to run the complete project.

For frontend-only development:

```bash
cd frontend
bun install
bun run start
```

For backend-only development, start PostgreSQL first and run the Spring Boot app from the `backend/` directory with Maven.

## Notes

- The frontend is published on host port `4200`.
- The backend is published on host port `8080`.
- The database is published on host port `5432`.
- The login is intentionally simple and local-only.
- Database credentials are defined in `docker-compose.yml`.
