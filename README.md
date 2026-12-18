# E-Bank Agentic Microservices Platform (`ebank-ms-app`)

**Author:** ELMEHDI HYNDI  
**Repository:** [tp-2-agentic-distributed-systems](https://github.com/mehdi99-jpg/tp-2-agentic-distributed-systems)  
**Stack:** Java 21 · Spring Boot `4.1.3` · Spring Cloud `2025.1.5` · Spring AI `2.1.1` · Ollama (`qwen3.5:9b`) · MCP (Streamable HTTP) · Discord (JDA) · Telegram Bots API

---

## Overview

`ebank-ms-app` is a distributed **Agentic Microservices Banking Platform** built with Spring Boot, Spring Cloud, and Spring AI. It combines classic cloud-native microservices patterns (service discovery, reactive API gateway, declarative inter-service communication with circuit breakers) with **Model Context Protocol (MCP)** tool exposure and a local multimodal **AI Agent** (`ebank-bot`) accessible via **HTTP REST / Swagger UI**, **API Gateway**, **Discord**, and **Telegram** (including **Vision** image understanding).

---

## Global Architecture

```mermaid
flowchart LR
    subgraph Clients["User Channels"]
        HTTP["REST / Swagger UI"]
        DISC["Discord Server (JDA)"]
        TELE["Telegram (Text + Images)"]
    end

    subgraph Infra["Spring Cloud Infrastructure"]
        EUREKA["discovery-service\nEureka Server :8761"]
        GW["gateway-service\nSpring Cloud Gateway :9999"]
    end

    subgraph AI["Agentic AI Layer"]
        BOT["ebank-bot :8058\nEbankAIAgent + Session Memory\nMCP Streamable Client"]
        OLLAMA["Local Ollama :11434\nqwen3.5:9b (Tools + Vision)"]
    end

    subgraph Core["Business Microservices & MCP Servers"]
        CUST["customer-service :8056\nREST /api/customers\nMCP /mcp + H2 customer-db"]
        EBANK["ebank-service :8057\nREST /api/accounts\nMCP /mcp + H2 accounts-db\nOpenFeign + Resilience4j"]
    end

    HTTP --> GW
    GW -->|Dynamic Discovery Routing| CUST
    GW -->|Dynamic Discovery Routing| EBANK
    GW -->|Dynamic Discovery Routing| BOT

    DISC <-->|WebSocket| BOT
    TELE <-->|Long Polling| BOT

    BOT <-->|LLM Inference & Vision| OLLAMA
    BOT <-->|MCP Streamable HTTP /mcp| CUST
    BOT <-->|MCP Streamable HTTP /mcp| EBANK
    EBANK -->|OpenFeign + Circuit Breaker| CUST

    CUST -.->|Registers| EUREKA
    EBANK -.->|Registers| EUREKA
    BOT -.->|Registers| EUREKA
    GW -.->|Discovers Routes| EUREKA
```

---

## Microservices Summary

| Module | Port | Role | Key Technologies | Documentation |
| :--- | :---: | :--- | :--- | :--- |
| **`discovery-service`** | `8761` | Service Registry | Netflix Eureka Server, Actuator | [README](discovery-service/README.md) |
| **`gateway-service`** | `9999` | Reactive API Gateway | Spring Cloud Gateway WebFlux, Dynamic Discovery Routing, Reactor Netty | [README](gateway-service/README.md) |
| **`customer-service`** | `8056` | Customer CRUD + MCP Server | Spring Data JPA, H2 (`customer-db`), Spring AI MCP Server (`streamable`), OpenAPI | [README](customer-service/README.md) |
| **`ebank-service`** | `8057` | Bank Accounts CRUD + MCP Server | Spring Data JPA, H2 (`accounts-db`), OpenFeign, Resilience4j Circuit Breaker, MCP Server | [README](ebank-service/README.md) |
| **`ebank-bot`** | `8058` | Agentic AI Orchestrator | Spring AI `2.1.1` (Session API, MCP Client), Ollama `qwen3.5:9b`, Discord JDA, Telegram Bots `10.4.0` | [README](ebank-bot/README.md) |

---

## End-to-End Workflow (How Everything Works Together)

1. **Service Registration (`discovery-service`):**
   - `discovery-service` boots first on port `8761`. Every microservice (`customer-service`, `ebank-service`, `gateway-service`, `ebank-bot`) registers itself with Eureka so services can locate each other by logical name rather than hardcoded hostnames.
2. **Dynamic Routing (`gateway-service`):**
   - `gateway-service` exposes a single entry point on port `9999` using `DiscoveryClientRouteDefinitionLocator`. Incoming requests to `/CUSTOMER-SERVICE/**`, `/EBANK-SERVICE/**`, or `/EBANK-BOT/**` are dynamically load-balanced and forwarded to the right microservice.
3. **Fault-Tolerant Inter-Service Communication (`ebank-service` → `customer-service`):**
   - When fetching or creating a bank account, `ebank-service` calls `customer-service` via **OpenFeign** (`@FeignClient(name = "customer-service")`).
   - A **Resilience4j `@CircuitBreaker`** protects this call: if `customer-service` is unavailable, `ebank-service` gracefully falls back to a default `Customer` (`"Not Available"`) instead of failing the request.
4. **MCP Tool Exposure (`customer-service` & `ebank-service`):**
   - Both business microservices act as **MCP Streamable HTTP Servers** (`spring.ai.mcp.server.protocol=streamable`) exposing their domain operations (`getAllCustomers`, `findCustomerById`, `saveCustomer`, `getAllBankAccounts`, `getBankAccountById`, `save`) via `@McpTool` at `/mcp`.
5. **Agentic AI Orchestration (`ebank-bot` + Ollama):**
   - `ebank-bot` connects to both MCP servers as an **MCP Client**, automatically discovering all banking tools at startup and binding them to `ChatClient` via `.defaultTools(tools)`.
   - Conversation history is preserved per session (`sessionId`, Discord channel ID, or Telegram `chatId`) using Spring AI 2.1's **Session API** (`SessionService` + `SessionAdvisors` + `InMemorySessionRepository`).
   - A strict system prompt enforces **off-topic guardrails** so the assistant only answers E-Bank customer and account queries.
   - Local **Ollama `qwen3.5:9b`** handles reasoning, tool calling, and **multimodal vision** (e.g., extracting customer details from a photo sent on Telegram and creating the customer in `customer-service` via MCP).

---

## Project Highlights & Snapshots

### 1. Service Discovery (Eureka Dashboard)
All microservices registered and healthy in `discovery-service`:

![Eureka Dashboard](snapshots/discovery-service-eureka-dashboard.png)

### 2. Customer & Bank Account Microservices (Swagger, Feign & Circuit Breaker)
| Customer Service Swagger UI | Bank Account Enriched via OpenFeign | Resilience4j Circuit Breaker Fallback |
| :---: | :---: | :---: |
| ![Customer Swagger](snapshots/customer-service-swagger-ui.png) | ![Feign Enrichment](snapshots/ebank-service-account-by-id-with-customer-feign.png) | ![Circuit Breaker Fallback](snapshots/ebank-service-circuit-breaker-fallback.png) |

### 3. API Gateway Dynamic Routing (`:9999`)
Routing `/EBANK-BOT/chat` through Spring Cloud Gateway directly to `ebank-bot` + MCP tools:

![Gateway Dynamic Routing to Ebank Bot](snapshots/gateway-service-ebank-bot-customers-plain-text.png)

### 4. Agentic AI Capabilities (Memory, Guardrails & MCP Tools)
| Conversation Memory Recall | Off-Topic Guardrail | Creating a Bank Account via MCP |
| :---: | :---: | :---: |
| ![Session Memory](snapshots/ebank-bot-memory-turn2-recall.png) | ![Off-topic Guardrail](snapshots/ebank-bot-offtopic-guardrail.png) | ![MCP Create Account](snapshots/ebank-bot-mcp-create-account.png) |

### 5. Multi-Channel Bots (Discord & Multimodal Telegram)
| Discord Bot (`EbankBot`) — Create Account via MCP | Telegram Bot (`@mhyndi_ebank_bot`) — Vision + MCP Create Customer |
| :---: | :---: |
| ![Discord Create Account](snapshots/ebank-bot-discord-create-account.png) | ![Telegram Vision Create Customer](snapshots/ebank-bot-telegram-vision-create-customer.jpg) |

---

## Getting Started

### Prerequisites
- **Java 21** (e.g., GraalVM JDK 21)
- **Maven** (or the included `./mvnw` / `mvnw.cmd` wrapper)
- **Ollama** installed locally with `qwen3.5:9b` pulled:
  ```bash
  ollama pull qwen3.5:9b
  ```
- *(Optional for chat integrations)* Discord Bot Token (`DISCORD_BOT_TOKEN`) and Telegram Bot Token (`TELEGRAM_BOT_TOKEN`) placed in a gitignored `ebank-bot/.env` file or system environment variables.

### Recommended Startup Order
Start the services in the following order so Eureka discovery and MCP client handshakes succeed cleanly:

1. **`discovery-service`** (`8761`) — Eureka Server
2. **`customer-service`** (`8056`) — Customer REST & MCP Server
3. **`ebank-service`** (`8057`) — Account REST & MCP Server
4. **`gateway-service`** (`9999`) — Reactive API Gateway
5. **`ebank-bot`** (`8058`) — AI Agent, REST `/chat`, Discord Bot & Telegram Bot *(requires `8056`, `8057`, and Ollama `11434` running)*

### Quick Verification URLs
- **Eureka Dashboard:** `http://localhost:8761`
- **Customer Service Swagger UI:** `http://localhost:8056/swagger-ui.html`
- **E-Bank Service Swagger UI:** `http://localhost:8057/swagger-ui.html`
- **E-Bank Bot Swagger UI:** `http://localhost:8058/swagger-ui.html`
- **Gateway → Customers:** `http://localhost:9999/CUSTOMER-SERVICE/api/customers`
- **Gateway → Accounts:** `http://localhost:9999/EBANK-SERVICE/api/accounts`
- **Gateway → AI Bot:** `http://localhost:9999/EBANK-BOT/chat?query=Give%20me%20all%20customers`
