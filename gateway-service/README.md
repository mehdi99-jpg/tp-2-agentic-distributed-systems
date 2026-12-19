# Gateway Service (`gateway-service`)

**Author:** ELMEHDI HYNDI  
**Module:** `net.mhyndi:gateway-service` · **Port:** `9999`  
**Parent Project:** [ebank-ms-app](../README.md)

---

## Overview

`gateway-service` is the reactive **API Gateway** built on **Spring Cloud Gateway (WebFlux)**. It acts as the single entry point on port `9999` for external HTTP clients, dynamically discovering all registered microservices from Eureka and forwarding traffic with tuned timeouts for AI/LLM requests.

---

## Architecture & Workflow

```mermaid
flowchart LR
    CLIENT["Browser / HTTP Client"] -->|:9999| GW["gateway-service\nSpring Cloud Gateway WebFlux"]
    EUREKA["discovery-service :8761"] -.->|ReactiveDiscoveryClient\nRoute Locator| GW

    GW -->|/CUSTOMER-SERVICE/**| CUST["customer-service :8056"]
    GW -->|/EBANK-SERVICE/**| EBANK["ebank-service :8057"]
    GW -->|/EBANK-BOT/**| BOT["ebank-bot :8058"]
```

### How It Works
1. **Dynamic Discovery-Based Routing:** `GatewayServiceApplication` exposes a `DiscoveryClientRouteDefinitionLocator` bean backed by `ReactiveDiscoveryClient` and `DiscoveryLocatorProperties`. Any service registered in Eureka automatically becomes routable under `/<SERVICE-NAME>/**` (uppercase) without manual static route definitions.
2. **Global CORS for Angular Web Portal:** Configures `spring.cloud.gateway.server.webflux.globalcors` allowing `http://localhost:4200` (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`, all headers) so `Angular-Front` can securely call every microservice through port `9999`.
3. **LLM-Friendly Reactor Netty Tuning:** Because local Ollama inference (`qwen3.5:9b`) plus MCP tool calls can take several seconds, `application.yml` configures extended Netty HTTP client timeouts (`connect-timeout: 10000`, `response-timeout: 120s`, `pool.max-idle-time: 15s`) to prevent `PrematureCloseException` errors on `/EBANK-BOT/chat` and `/EBANK-BOT/chatStream`.

---

## Key Routes

| Gateway URL | Target Service | Description |
| :--- | :--- | :--- |
| `GET /CUSTOMER-SERVICE/api/customers` | `customer-service` (`8056`) | List all customers |
| `GET /EBANK-SERVICE/api/accounts` | `ebank-service` (`8057`) | List all bank accounts |
| `GET /EBANK-BOT/chat?query=...` | `ebank-bot` (`8058`) | Chat with the E-Bank AI Agent (plain text) |
| `GET /EBANK-BOT/chatStream?query=...` | `ebank-bot` (`8058`) | Stream real-time AI tokens (`Flux<String>`, `text/plain`) |

---

## Running & Verification

Ensure `discovery-service` (`8761`) is running first, then start the gateway:

```bash
cd gateway-service
./mvnw spring-boot:run
```

---

## Snapshots

### Static Route Tests
| Customers Route | Accounts Route |
| :---: | :---: |
| ![Customers Route](../snapshots/gateway-service-customers-route.png) | ![Accounts Route](../snapshots/gateway-service-accounts-route.png) |

### Dynamic Discovery Routing (`/SERVICE-NAME/**`)
| Dynamic Customers Route | Dynamic Accounts Route |
| :---: | :---: |
| ![Dynamic Customers Route](../snapshots/gateway-service-dynamic-customers-route.png) | ![Dynamic Accounts Route](../snapshots/gateway-service-dynamic-accounts-route.png) |

### Routing to `ebank-bot` (Plain Text AI Responses via Gateway)
| `/EBANK-BOT/chat` Basic Prompt | `/EBANK-BOT/chat` Listing Customers via MCP |
| :---: | :---: |
| ![Gateway Chat Plain Text](../snapshots/gateway-service-ebank-bot-chat-plain-text.png) | ![Gateway Customers Plain Text](../snapshots/gateway-service-ebank-bot-customers-plain-text.png) |
