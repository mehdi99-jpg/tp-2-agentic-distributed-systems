# E-Bank AI — Angular Web Portal (`Angular-Front`)

**Author:** ELMEHDI HYNDI  
**Module:** `angular-front` · **Port:** `4200`  
**Parent Project:** [ebank-ms-app](../README.md)  
**Stack:** Angular `21.2` · Angular Signal Forms (`@angular/forms/signals`) · RxJS `7.8` · `ngx-markdown` `21` · Bootstrap `5.3` · Bootstrap Icons

---

## Overview

`Angular-Front` is the modern, responsive web portal for the **E-Bank Agentic Microservices Platform**. It communicates exclusively with **Spring Cloud Gateway (`http://localhost:9999`)** to manage bank accounts, onboard customers, and interact in real time with the **E-Bank AI Assistant (`ebank-bot`)** via reactive token streaming and formatted Markdown rendering.

The UI follows a clean **modern private-banking / fintech** aesthetic featuring frosted-glass cards, a softly blurred architectural banking atrium backdrop (`public/images/ebank-bg.jpg`), `Plus Jakarta Sans` + `JetBrains Mono` typography, KPI portfolio cards, and responsive mobile navigation.

---

## Architecture & Data Flow

```mermaid
flowchart LR
    subgraph UI["Angular-Front (:4200)"]
        NAV["Navbar Shell\nAccounts · Customers · AI Assistant"]
        ACC["Accounts & AddAccount\nKPI Tiles + Signal Forms"]
        CUST["Customers & AddCustomer\nDirectory + Signal Forms"]
        BOT["BotUi (/bot)\nStreaming Progress Events + ngx-markdown"]
        INT["loadingInterceptorInterceptor\n+ LoadingService (Signal)"]
    end

    GW["gateway-service :9999\nGlobal CORS + Dynamic Routing"]
    CS["customer-service :8056"]
    ES["ebank-service :8057"]
    AI["ebank-bot :8058\n/chat & /chatStream (Flux)"]

    NAV --> ACC & CUST & BOT
    ACC & CUST & BOT --> INT
    INT -->|HTTP + Streaming Events| GW
    GW -->|/CUSTOMER-SERVICE/**| CS
    GW -->|/EBANK-SERVICE/**| ES
    GW -->|/EBANK-BOT/**| AI
```

---

## Routes & Key Features

| Route | Component | Backend Endpoint (via Gateway `:9999`) | Highlights |
| :--- | :--- | :--- | :--- |
| `/` | Redirect → `/accounts` | — | Default entry point |
| `/accounts` | `Accounts` | `GET /EBANK-SERVICE/api/accounts` | KPI strip (*Total Portfolio*, *Savings/Current*, *Account Holders*), typed `AccountListState` RxJS error pipeline, live badges |
| `/add-account` | `AddAccount` | `POST /EBANK-SERVICE/api/accounts` & `GET /CUSTOMER-SERVICE/api/customers` | Angular 21 **Signal Forms** (`min(1000)`, `required`), account type dropdown, live customer selector |
| `/customers` | `Customers` | `GET /CUSTOMER-SERVICE/api/customers` | Client directory with initial avatars, `mailto:` links, error card, and mobile-responsive layout |
| `/add-customer` | `AddCustomer` | `POST /CUSTOMER-SERVICE/api/customers` | Angular 21 **Signal Forms** (`required`, `minLength(2)`, `email`) with instant touch/invalid feedback |
| `/bot` | `BotUi` | `GET /EBANK-BOT/chatStream` (`Flux<String>`) | Real-time streaming via `HttpClient` `observe: 'events'` + `reportProgress: true`, quick suggestion chips, and `ngx-markdown` rich table/list rendering |

### Core Infrastructure
- **Global HTTP Loading State (`LoadingService` + `loadingInterceptorInterceptor`):** Uses an Angular `signal<boolean>` exposed via `.asReadonly()` and an RxJS `finalize()` functional interceptor registered via `provideHttpClient(withInterceptors([loadingInterceptorInterceptor]))` in `app.config.ts`.
- **Markdown Rendering:** Configured globally with `provideMarkdown()` (`ngx-markdown`) and styled with `.ebank-markdown` for crisp bordered tables, headings, lists, and code blocks.

---

## UI Showcase (Latest Version — UI v2)

### 1. Bank Accounts Dashboard & Portfolio KPIs (`/accounts`)
![Bank Accounts Dashboard](snapshots/ui-v2-accounts-dashboard.jpg)

### 2. Signal Forms — Open Bank Account & Register Customer (`/add-account`, `/add-customer`)
| Open Bank Account (Live Customer Selector & Type Dropdown) | Register Customer (Name & Email Signal Validation) |
| :---: | :---: |
| ![Open Bank Account](snapshots/ui-v2-add-account.jpg) | ![Register Customer](snapshots/ui-v2-add-customer.jpg) |

### 3. E-Bank AI Assistant — Live Streaming & Markdown Tables (`/bot`)
| Streaming Loading State (`LoadingService` + Suggestion Chips) | Rendered Markdown Response (`ngx-markdown` Table) |
| :---: | :---: |
| ![AI Assistant Loading](snapshots/ui-v2-bot-loading.jpg) | ![AI Assistant Markdown Response](snapshots/ui-v2-bot-response.jpg) |

### 4. Responsive Mobile View & Error Resilience
| Customers Directory (iPhone 16 Mobile Layout) | Graceful Gateway Error State |
| :---: | :---: |
| ![Customers Mobile](snapshots/ui-v2-customers-mobile.jpg) | ![Accounts Error State](snapshots/accounts-list-error-state.png) |

---

## Running Locally

### Prerequisites
- **Node.js 20+** and **npm**
- Backend stack running (`discovery-service`, `customer-service`, `ebank-service`, `gateway-service`, `ebank-bot`, and Ollama `qwen3.5:9b`)

### Start Development Server
```bash
cd Angular-Front
npm install
npx ng serve
```

Open `http://localhost:4200/` in your browser (redirects to `/accounts`).

### Production Build
```bash
cd Angular-Front
npx ng build
```
