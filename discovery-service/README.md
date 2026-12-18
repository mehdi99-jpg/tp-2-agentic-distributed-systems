# Discovery Service (`discovery-service`)

**Author:** ELMEHDI HYNDI  
**Module:** `net.mhyndi:discovery-service` · **Port:** `8761`  
**Parent Project:** [ebank-ms-app](../README.md)

---

## Overview

`discovery-service` is the central **Netflix Eureka Service Registry** for the E-Bank microservices ecosystem. Every business, gateway, and AI microservice registers its host, port, and health status here at startup, enabling dynamic service discovery and client-side load balancing without hardcoded network addresses.

---

## Architecture & Workflow

```mermaid
flowchart TB
    EUREKA["discovery-service\nEureka Server :8761"]

    CUST["customer-service :8056"] -->|Registers & Heartbeats| EUREKA
    EBANK["ebank-service :8057"] -->|Registers & Resolves customer-service| EUREKA
    BOT["ebank-bot :8058"] -->|Registers & Heartbeats| EUREKA
    GW["gateway-service :9999"] -->|Fetches Registry for Dynamic Routes| EUREKA
```

### How It Works
1. Annotated with `@EnableEurekaServer` in `DiscoveryServiceApplication.java`.
2. Configured as a standalone registry (`eureka.client.register-with-eureka=false`, `eureka.client.fetch-registry=false`) so it does not attempt to register with itself.
3. Microservices send periodic heartbeats to `:8761`. Both `gateway-service` (for dynamic HTTP routing) and `ebank-service` (for OpenFeign calls to `customer-service`) query this registry to resolve live instances.

---

## Configuration (`application.properties`)

| Property | Value | Purpose |
| :--- | :--- | :--- |
| `spring.application.name` | `discovery-service` | Logical service name |
| `server.port` | `8761` | Default Eureka dashboard & API port |
| `eureka.client.register-with-eureka` | `false` | Standalone server mode |
| `eureka.client.fetch-registry` | `false` | Does not fetch registry from peers |

---

## Running & Verification

```bash
cd discovery-service
./mvnw spring-boot:run
```

Open the Eureka Dashboard at **`http://localhost:8761`** to inspect all registered microservices.

---

## Snapshots

### Eureka Dashboard with Registered Microservices
![Eureka Dashboard](../snapshots/discovery-service-eureka-dashboard.png)
