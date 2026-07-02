# Project Documentation: Fabrication Planning System

## 1. System Overview & Design Goals
This project implements a fabrication planning workflow application designed to simulate the release of ISO drawings, spool tracking, material requirement management, and fabrication batch generation. The system is built using an Angular frontend, a Spring Boot REST API backend, and a PostgreSQL database.

The primary design goal was to develop a functional prototype demonstrating core full-stack development skills: database design, robust backend API development, and responsive frontend implementation, while strictly adhering to the specified business requirements.

## 2. Key Business & Technical Assumptions
To ensure the project's scope remained manageable while addressing the functional requirements, the following assumptions were made:

### User and Authentication
*   **Single User Model:** Given the project scope, it is assumed that only one planner uses the application at a time. Consequently, concurrent user conflicts (e.g., race conditions during batch generation) were not prioritized in the prototype.
*   **Authentication:** Basic hardcoded authentication is utilized as permitted by the assignment specifications, ensuring simplicity for local demonstration.

### Business Logic
*   **Batching Atomicity:** Batch generation is treated as an atomic operation. Only spools with fully available materials at the moment of batch generation are included.
*   **Pending Spool Management:**
    *   A "Pending Spool" indicates a requirement that cannot yet be fulfilled.
    *   Materials associated with a pending spool are treated as **notes/requirements** rather than committed allocations.
    *   When material stock levels are updated, the "Generate Batch" action re-evaluates all pending spools against the current stock to determine if they have become eligible for fabrication.
*   **Material Commitment:** Material allocation and stock deduction occur exclusively during the "Generate Batch" process. Materials are linked to a spool at that time, and the corresponding quantities are deducted from the `material_stock` table.

## 3. Core Design Decisions
*   **Backend Responsibility:** The Spring Boot backend acts as the single source of truth for business logic. This ensures that the material availability verification and stock deduction happen safely on the server side to maintain data integrity.
*   **API Structure:** RESTful principles were followed, providing CRUD endpoints for `materials`, `isos`, `spools`, and `batches`. This modularity allows the frontend to be developed independently while ensuring clear separation of concerns.
*   **Data Model:** The database schema closely follows the suggested design, ensuring efficient relationships between `isos`, `spools`, `materials`, and `batches`.

## 4. Future Considerations & Limitations
*   **Multi-user Support:** To support concurrent planners, implementing optimistic locking or database transactions for batch generation would be required to prevent race conditions in stock updates.
*   **Notification System:** A feature to automatically notify planners when materials arrive or when previously pending spools become eligible for batching would improve workflow efficiency.
*   **Advanced Reporting:** Expanding the dashboard with detailed historical data analysis on material consumption and batch performance.
*   **Full Authentication:** Integration with an identity provider (e.g., Keycloak or OAuth2) would be necessary for production deployment.
