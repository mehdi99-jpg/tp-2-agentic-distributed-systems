# E-Bank Agentic Microservices Platform (`ebank-ms-app`)

**Author:** ELMEHDI HYNDI  
**Repository:** [tp-2-agentic-distributed-systems](https://github.com/mehdi99-jpg/tp-2-agentic-distributed-systems)  
**Stack:** Java 21 · Spring Boot `4.1.3` · Spring Cloud `2025.1.5` · Spring AI `2.1.1` · Ollama (`qwen3.5:9b`) · MCP (Streamable HTTP) · Angular `21.2` (Signal Forms, `ngx-markdown`) · Discord (JDA) · Telegram Bots API

---

## Overview

`ebank-ms-app` is a distributed **Agentic Microservices Banking Platform** built with Spring Boot, Spring Cloud, Spring AI, and Angular 21. It combines cloud-native microservices patterns (service discovery, reactive API gateway with CORS, declarative inter-service communication with circuit breakers) with **Model Context Protocol (MCP)** tool exposure, a local multimodal **AI Agent** (`ebank-bot`) supporting **reactive token streaming (`/chatStream`)**, and a polished **Angular 21 Web Portal** alongside **Discord** and **Telegram** (including **Vision** image understanding).

---

## Global Architecture

```mermaid
flowchart LR
    subgraph Clients["User Channels"]
        ANG["Angular-Front :4200\nSignal Forms + Streaming AI UI"]
        HTTP["REST / Swagger UI"]
        DISC["Discord Server (JDA)"]
        TELE["Telegram (Text + Images)"]
    end

    subgraph Infra["Spring Cloud Infrastructure"]
        EUREKA["discovery-service\nEureka Server :8761"]
        GW["gateway-service\nSpring Cloud Gateway :9999\nGlobal CORS + Dynamic Routes"]
    end

    subgraph AI["Agentic AI Layer"]
        BOT["ebank-bot :8058\nEbankAIAgent (/chat & /chatStream)\nSession Memory + MCP Client"]
        OLLAMA["Local Ollama :11434\nqwen3.5:9b (Tools + Vision)"]
    end

    subgraph Core["Business Microservices & MCP Servers"]
        CUST["customer-service :8056\nREST /api/customers\nMCP /mcp + H2 customer-db"]
        EBANK["ebank-service :8057\nREST /api/accounts\nMCP /mcp + H2 accounts-db\nOpenFeign + Resilience4j"]
    end

    ANG --> GW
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

## Modules Summary

| Module | Port | Role | Key Technologies | Documentation |
| :--- | :---: | :--- | :--- | :--- |
| **`discovery-service`** | `8761` | Service Registry | Netflix Eureka Server, Actuator | [README](discovery-service/README.md) |
| **`gateway-service`** | `9999` | Reactive API Gateway | Spring Cloud Gateway WebFlux, Global CORS, Dynamic Discovery Routing, Reactor Netty | [README](gateway-service/README.md) |
| **`customer-service`** | `8056` | Customer CRUD + MCP Server | Spring Data JPA, H2 (`customer-db`), Spring AI MCP Server (`streamable`), OpenAPI | [README](customer-service/README.md) |
| **`ebank-service`** | `8057` | Bank Accounts CRUD + MCP Server | Spring Data JPA, H2 (`accounts-db`), OpenFeign, Resilience4j Circuit Breaker, MCP Server | [README](ebank-service/README.md) |
| **`ebank-bot`** | `8058` | Agentic AI Orchestrator | Spring AI `2.1.1` (Session API, Reactive `Flux` Streaming, MCP Client), Ollama `qwen3.5:9b`, Discord JDA, Telegram Bots `10.4.0` | [README](ebank-bot/README.md) |
| **`Angular-Front`** | `4200` | Digital Banking Web Portal | Angular `21.2`, Signal Forms, Signal HTTP Loading Interceptor, `ngx-markdown`, Bootstrap `5.3` | [README](Angular-Front/README.md) |

---

## End-to-End Workflow (How Everything Works Together)

1. **Service Registration (`discovery-service`):**
   - `discovery-service` boots first on port `8761`. Every backend microservice (`customer-service`, `ebank-service`, `gateway-service`, `ebank-bot`) registers with Eureka for dynamic service discovery.
2. **Dynamic Routing & CORS (`gateway-service`):**
   - `gateway-service` exposes a single entry point on port `9999` using `DiscoveryClientRouteDefinitionLocator` and global CORS for `http://localhost:4200`. Requests to `/CUSTOMER-SERVICE/**`, `/EBANK-SERVICE/**`, or `/EBANK-BOT/**` are dynamically load-balanced and forwarded.
3. **Fault-Tolerant Inter-Service Communication (`ebank-service` → `customer-service`):**
   - When fetching or creating a bank account, `ebank-service` calls `customer-service` via **OpenFeign** (`@FeignClient(name = "customer-service")`), protected by a **Resilience4j `@CircuitBreaker`** fallback.
4. **MCP Tool Exposure (`customer-service` & `ebank-service`):**
   - Both business microservices act as **MCP Streamable HTTP Servers** (`spring.ai.mcp.server.protocol=streamable`) exposing their domain operations (`getAllCustomers`, `findCustomerById`, `saveCustomer`, `getAllBankAccounts`, `getBankAccountById`, `save`) via `@McpTool` at `/mcp`.
5. **Agentic AI Orchestration & Streaming (`ebank-bot` + Ollama):**
   - `ebank-bot` connects to both MCP servers as an **MCP Client**, binds all tools to `ChatClient`, preserves per-session conversation history using Spring AI 2.1's **Session API**, and exposes both blocking (`/chat`) and reactive streaming (`GET /chatStream` returning `Flux<String>`) endpoints alongside **Discord** and **Telegram** (with multimodal Vision).
6. **Modern Angular 21 Portal (`Angular-Front`):**
   - Connects exclusively through `gateway-service:9999` with a signal-based HTTP loading interceptor, live KPI dashboards, **Angular 21 Signal Forms** for creating accounts and customers, and a streaming **AI Assistant** UI rendered with `ngx-markdown`.

---

## Project Highlights & Snapshots

### 1. Angular 21 Digital Banking Portal (`Angular-Front` — UI v2)
Full-featured frosted-glass fintech UI with portfolio KPIs, Signal Forms validation, mobile responsiveness, and live streaming Markdown AI responses (see [Angular-Front README](Angular-Front/README.md) for full details):

![Angular Accounts Dashboard](Angular-Front/snapshots/ui-v2-accounts-dashboard.jpg)

| Open Bank Account (Signal Forms) | Register Customer (Signal Forms) |
| :---: | :---: |
| ![Add Account Form](Angular-Front/snapshots/ui-v2-add-account.jpg) | ![Add Customer Form](Angular-Front/snapshots/ui-v2-add-customer.jpg) |

| AI Assistant — Streaming Loading State | AI Assistant — Formatted Markdown Table |
| :---: | :---: |
| ![Bot Streaming Loading](Angular-Front/snapshots/ui-v2-bot-loading.jpg) | ![Bot Markdown Response](Angular-Front/snapshots/ui-v2-bot-response.jpg) |

| Responsive Mobile Directory (iPhone 16) |
| :---: |
| ![Customers Mobile View](Angular-Front/snapshots/ui-v2-customers-mobile.jpg) |

### 2. Service Discovery (Eureka Dashboard)
All microservices registered and healthy in `discovery-service`:

![Eureka Dashboard](snapshots/discovery-service-eureka-dashboard.png)

### 3. Customer & Bank Account Microservices (Swagger, Feign & Circuit Breaker)
| Customer Service Swagger UI | Bank Account Enriched via OpenFeign | Resilience4j Circuit Breaker Fallback |
| :---: | :---: | :---: |
| ![Customer Swagger](snapshots/customer-service-swagger-ui.png) | ![Feign Enrichment](snapshots/ebank-service-account-by-id-with-customer-feign.png) | ![Circuit Breaker Fallback](snapshots/ebank-service-circuit-breaker-fallback.png) |

### 4. API Gateway Dynamic Routing (`:9999`)
Routing `/EBANK-BOT/chat` through Spring Cloud Gateway directly to `ebank-bot` + MCP tools:

![Gateway Dynamic Routing to Ebank Bot](snapshots/gateway-service-ebank-bot-customers-plain-text.png)

### 5. Agentic AI Capabilities (Memory, Guardrails & MCP Tools)
| Conversation Memory Recall | Off-Topic Guardrail | Creating a Bank Account via MCP |
| :---: | :---: | :---: |
| ![Session Memory](snapshots/ebank-bot-memory-turn2-recall.png) | ![Off-topic Guardrail](snapshots/ebank-bot-offtopic-guardrail.png) | ![MCP Create Account](snapshots/ebank-bot-mcp-create-account.png) |

### 6. Multi-Channel Bots (Discord & Multimodal Telegram)
| Discord Bot (`EbankBot`) — Create Account via MCP | Telegram Bot (`@mhyndi_ebank_bot`) — Vision + MCP Create Customer |
| :---: | :---: |
| ![Discord Create Account](snapshots/ebank-bot-discord-create-account.png) | ![Telegram Vision Create Customer](snapshots/ebank-bot-telegram-vision-create-customer.jpg) |

---

## Getting Started

### Prerequisites
- **Java 21** (e.g., GraalVM JDK 21) & **Maven** (or the included `./mvnw` / `mvnw.cmd` wrapper)
- **Node.js 20+** & **npm** (for `Angular-Front`)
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
5. **`ebank-bot`** (`8058`) — AI Agent (`/chat`, `/chatStream`), Discord Bot & Telegram Bot *(requires `8056`, `8057`, and Ollama `11434` running)*
6. **`Angular-Front`** (`4200`) — Digital Banking Web Portal (`cd Angular-Front && npm install && npx ng serve`)

### Quick Verification URLs
- **Angular Web Portal:** `http://localhost:4200` (`/accounts`, `/customers`, `/add-account`, `/add-customer`, `/bot`)
- **Eureka Dashboard:** `http://localhost:8761`
- **Customer Service Swagger UI:** `http://localhost:8056/swagger-ui.html`
- **E-Bank Service Swagger UI:** `http://localhost:8057/swagger-ui.html`
- **E-Bank Bot Swagger UI:** `http://localhost:8058/swagger-ui.html`
- **Gateway → Customers:** `http://localhost:9999/CUSTOMER-SERVICE/api/customers`
- **Gateway → Accounts:** `http://localhost:9999/EBANK-SERVICE/api/accounts`
- **Gateway → AI Bot (Blocking):** `http://localhost:9999/EBANK-BOT/chat?query=Give%20me%20all%20customers`
- **Gateway → AI Bot (Streaming):** `http://localhost:9999/EBANK-BOT/chatStream?query=Give%20me%20all%20customers`
