# E-Bank Service (`ebank-service`)

**Author:** ELMEHDI HYNDI  
**Module:** `net.mhyndi:ebank-service` · **Port:** `8057`  
**Parent Project:** [ebank-ms-app](../README.md)

---

## Overview

`ebank-service` manages customer bank accounts (`SAVING-ACCOUNT`, `CURRENT-ACCOUNT`) backed by an H2 in-memory database (`accounts-db`). It demonstrates **inter-service communication with OpenFeign**, **fault tolerance with Resilience4j Circuit Breaker**, and **agentic tool exposure via MCP Streamable HTTP** (`spring.ai.mcp.server.protocol=streamable`).

---

## Architecture & Workflow

```mermaid
flowchart LR
    GW["gateway-service :9999"] -->|REST /api/accounts| CTRL["EbankRestController"]
    BOT["ebank-bot :8058"] -->|MCP Streamable HTTP /mcp| SVC["EbankService\n(@McpTool methods)"]

    CTRL --> SVC
    SVC --> REPO["BankAccountRepository\n(JpaRepository)"]
    REPO --> DB[("H2 In-Memory DB\naccounts-db")]

    SVC --> FEIGN["CustomerRestClient\n(@FeignClient + @CircuitBreaker)"]
    FEIGN -->|Success| CUST["customer-service :8056"]
    FEIGN -.->|Fallback when down| FB["Default Customer\n(name: Not Available)"]
```

### How It Works
1. **Account Persistence:** `BankAccount` stores `id` (UUID), `createdAt`, `balance`, `type`, `customerId`, and a `@Transient Customer customer` field populated dynamically via Feign.
2. **Declarative Inter-Service Calls (`CustomerRestClient`):** Uses `@FeignClient(name = "customer-service")` resolved via Eureka to fetch customer details from `/api/customers/{id}`.
3. **Fault Tolerance (`@CircuitBreaker`):** Annotated with `@CircuitBreaker(name = "customerService", fallbackMethod = "getDefaultCustomer")`. If `customer-service` is offline or unreachable, `ebank-service` returns a fallback `Customer` (`"Not Available"`) instead of crashing with a `500` error.
4. **MCP Server (`/mcp`):** `EbankService` exposes `@McpTool` methods (`getAllBankAccounts`, `getBankAccountById`, `save`) so `ebank-bot` can list accounts, inspect account details, and open new accounts with auto-generated UUIDs and creation timestamps.
5. **Startup Data:** `EbankServiceApplication` seeds 5 randomized bank accounts for each of customers `1..3` (15 accounts total).

---

## Endpoints & MCP Tools

| Protocol | Endpoint / Tool | Description |
| :--- | :--- | :--- |
| REST | `GET /api/accounts` | Return all bank accounts |
| REST | `GET /api/accounts/{id}` | Return account by ID enriched with customer info via OpenFeign |
| REST | `POST /api/accounts` | Create a new bank account (validates customer via Feign) |
| MCP | `POST /mcp` (`getAllBankAccounts`, `getBankAccountById`, `save`) | Streamable HTTP MCP tools for AI agents |
| Docs | `GET /swagger-ui.html` | Interactive OpenAPI 3 documentation |
| DB | `GET /h2-console` | H2 Console (`jdbc:h2:mem:accounts-db`) |

---

## Running

Ensure `discovery-service` (`8761`) and `customer-service` (`8056`) are running, then start:

```bash
cd ebank-service
./mvnw spring-boot:run
```

---

## Snapshots

### H2 Console & Swagger UI
| H2 Database Console (`accounts-db`) | Swagger UI (`/swagger-ui.html`) |
| :---: | :---: |
| ![H2 Console](../snapshots/ebank-service-h2-console.png) | ![Swagger UI](../snapshots/ebank-service-swagger-ui.png) |

### Accounts REST API & OpenFeign Enrichment
| GET `/api/accounts` | Accounts List with UUIDs |
| :---: | :---: |
| ![Get All Accounts](../snapshots/ebank-service-get-all-accounts.png) | ![Accounts List with ID](../snapshots/ebank-service-accounts-list-with-id.png) |

### OpenFeign Enrichment vs. Resilience4j Circuit Breaker Fallback
| Account Enriched via OpenFeign (`customer-service` UP) | Circuit Breaker Fallback (`customer-service` DOWN) |
| :---: | :---: |
| ![Feign Enriched Account](../snapshots/ebank-service-account-by-id-with-customer-feign.png) | ![Circuit Breaker Fallback](../snapshots/ebank-service-circuit-breaker-fallback.png) |
