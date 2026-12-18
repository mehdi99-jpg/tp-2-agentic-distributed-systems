# Customer Service (`customer-service`)

**Author:** ELMEHDI HYNDI  
**Module:** `net.mhyndi:customer-service` · **Port:** `8056`  
**Parent Project:** [ebank-ms-app](../README.md)

---

## Overview

`customer-service` manages E-Bank customer records using Spring Data JPA and an in-memory H2 database (`customer-db`). In addition to standard REST endpoints documented with SpringDoc OpenAPI / Swagger UI, it acts as a **Model Context Protocol (MCP) Streamable HTTP Server** (`spring.ai.mcp.server.protocol=streamable`) so the `ebank-bot` AI agent can query and create customers directly as tools.

---

## Architecture & Workflow

```mermaid
flowchart LR
    GW["gateway-service :9999"] -->|REST /api/customers| CTRL["CustomerRestController"]
    EBANK["ebank-service :8057"] -->|OpenFeign /api/customers/{id}| CTRL
    BOT["ebank-bot :8058"] -->|MCP Streamable HTTP /mcp| SVC["CustomerService\n(@McpTool methods)"]

    CTRL --> SVC
    SVC --> REPO["CustomerRepository\n(JpaRepository)"]
    REPO --> DB[("H2 In-Memory DB\ncustomer-db")]
```

### Key Components
- **`entities/Customer.java`:** JPA `@Entity` (`id` auto-generated `IDENTITY`, `name`, `email`) using Lombok `@Getter`, `@Setter`, `@NoArgsConstructor`, `@AllArgsConstructor`, `@Builder`.
- **`repository/CustomerRepository.java`:** `JpaRepository<Customer, Long>`.
- **`service/CustomerService.java`:** Business logic layer exposing both service methods and **MCP Tools**:
  - `getAllCustomers()` (`@McpTool`) — retrieves all customers.
  - `findCustomerById(Long id)` (`@McpTool` + `@McpToolParam`) — fetches a single customer by ID.
  - `saveCustomer(Customer customer)` (`@McpTool` + `@McpToolParam`) — resets `id` to `null` before persisting so LLM-initiated creations always perform a clean JPA `INSERT` without merge/locking conflicts.
- **`controllers/CustomerRestController.java`:** REST API under `/api`.
- **`CustomerServiceApplication.java`:** Seeds 6 initial customers (`Mehdi`, `Hamza`, `Aymane`, `Zineb`, `Khadija`, `Redouane`) at startup via `CommandLineRunner`.

---

## Endpoints & MCP Tools

| Protocol | Endpoint / Tool | Description |
| :--- | :--- | :--- |
| REST | `GET /api/customers` | Return all customers |
| REST | `GET /api/customers/{id}` | Return customer by ID |
| REST | `POST /api/customers` | Create a new customer |
| MCP | `POST /mcp` (`getAllCustomers`, `findCustomerById`, `saveCustomer`) | Streamable HTTP MCP tools for AI agents |
| Docs | `GET /swagger-ui.html` · `GET /v3/api-docs` | Interactive OpenAPI 3 documentation |
| DB | `GET /h2-console` | H2 Console (`jdbc:h2:mem:customer-db`) |

---

## Running

```bash
cd customer-service
./mvnw spring-boot:run
```

---

## Snapshots

### H2 Database Console
![H2 Console](../snapshots/customer-service-h2-console.png)

### REST API Endpoints
| GET `/api/customers` | GET `/api/customers/{id}` |
| :---: | :---: |
| ![Get All Customers](../snapshots/customer-service-get-all-customers.png) | ![Get Customer By ID](../snapshots/customer-service-get-customer-by-id.png) |

### OpenAPI Docs & Swagger UI
| OpenAPI JSON (`/v3/api-docs`) | Swagger UI (`/swagger-ui.html`) |
| :---: | :---: |
| ![OpenAPI Docs](../snapshots/customer-service-openapi-docs.png) | ![Swagger UI](../snapshots/customer-service-swagger-ui.png) |
