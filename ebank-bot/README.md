# E-Bank AI Bot (`ebank-bot`)

**Author:** ELMEHDI HYNDI  
**Module:** `net.mhyndi:ebank-bot` · **Port:** `8058`  
**Parent Project:** [ebank-ms-app](../README.md)

---

## Overview

`ebank-bot` is the **Agentic AI Microservice** of the E-Bank platform. Built on **Spring AI `2.1.1`**, it pairs a local multimodal **Ollama (`qwen3.5:9b`)** model with **MCP (Model Context Protocol) Streamable HTTP Clients** connected to `customer-service` and `ebank-service`, per-session conversation memory via the **Spring AI 2.1 Session API**, strict off-topic guardrails, and three user-facing channels:

- **HTTP REST / Swagger UI / Angular Portal** (`GET /chat` and reactive streaming `GET /chatStream`, also routable via `gateway-service` at `/EBANK-BOT/chat` and `/EBANK-BOT/chatStream`)
- **Discord Bot** (`EbankBot` via JDA / `spring-boot-starter-discord`)
- **Telegram Bot** (`@mhyndi_ebank_bot` via `telegrambots` `10.4.0`, supporting **both text and multimodal image/vision** prompts)

---

## Architecture & Workflow

```mermaid
flowchart LR
    subgraph Channels["Input Channels"]
        REST["EbankChatbotController\nGET /chat & /chatStream (Flux)"]
        DISC["DiscordBot\n(@DiscordController / JDA)"]
        TELE["TelegramBot\n(Long Polling — Text + Photos)"]
    end

    subgraph Agent["ebank-bot :8058"]
        AI["EbankAIAgent (@Service)\nChatClient + Guardrail Prompt"]
        MEM["SessionService + SessionAdvisors\nInMemorySessionRepository"]
        MCP["MCP Streamable HTTP Client\nToolCallbackProvider (.defaultTools)"]
    end

    OLLAMA["Local Ollama :11434\nqwen3.5:9b (Tools + Vision)"]
    CUST["customer-service :8056\n/mcp"]
    EBANK["ebank-service :8057\n/mcp"]

    REST -->|sessionId| AI
    DISC -->|channelId| AI
    TELE -->|telegram-chatId + Prompt/Media| AI

    AI <--> MEM
    AI <-->|Inference & Vision| OLLAMA
    AI <--> MCP
    MCP <-->|Streamable HTTP| CUST
    MCP <-->|Streamable HTTP| EBANK
```

### How Everything Works Together
1. **Clean Separation of Concerns:**
   - `agents/EbankAIAgent.java` encapsulates the `ChatClient`, system prompt & off-topic guardrail, `SessionAdvisors`, and `.defaultTools(tools)`. It exposes overloaded blocking `chat(...)` and reactive streaming `chatStream(...)` (`Flux<String>`) methods.
   - `controllers/EbankChatbotController.java` exposes `GET /chat` (`String`) and `GET /chatStream` (`Flux<String>`, `text/plain`, parameters `query` and `sessionId`).
   - `discord/DiscordBot.java` listens to Discord `MessageReceivedEvent` (with `MESSAGE_CONTENT` intent enabled), ignores bot/blank messages, and scopes memory by Discord channel ID.
   - `telegram/TelegramBot.java` uses `TelegramBotsLongPollingApplication` + `OkHttpTelegramClient`, supports both text messages and photos (`PhotoSize` → `GetFile` → `UrlResource` → Spring AI `Media`), sends a typing indicator, and scopes memory by `"telegram-" + chatId`.
2. **Modern Spring AI 2.1 APIs:**
   - Uses **Session API** (`SessionService`, `SessionAdvisors`, `InMemorySessionRepository`) instead of deprecated `ChatMemory`.
   - Uses `.defaultTools(tools)` instead of deprecated `.defaultToolCallbacks(...)`.
3. **Secret Management:**
   - Bot tokens are loaded via `spring.config.import=optional:file:.env[.properties],optional:file:ebank-bot/.env[.properties]` and environment variables (`DISCORD_BOT_TOKEN`, `TELEGRAM_BOT_TOKEN`). `.env` is strictly gitignored so secrets are never committed.

---

## Configuration & Running

### Environment Variables (`ebank-bot/.env` — gitignored)
```properties
DISCORD_BOT_TOKEN=<your_discord_bot_token>
TELEGRAM_BOT_TOKEN=<your_telegram_bot_token>
```

### Prerequisites & Startup
Ensure **Ollama (`qwen3.5:9b`)**, **`customer-service` (`8056`)**, and **`ebank-service` (`8057`)** are running so `mcpSyncClients` can initialize at startup:

```bash
cd ebank-bot
./mvnw spring-boot:run
```

---

## Snapshots

### 1. Local Ollama Chat & Swagger UI
| Ollama Chat Test | Swagger UI (`/swagger-ui.html`) |
| :---: | :---: |
| ![Ollama Chat Test](../snapshots/ebank-bot-chat-ollama-test.png) | ![Swagger UI](../snapshots/ebank-bot-swagger-ui.png) |

### 2. Conversation Memory (Spring AI Session API) & Off-Topic Guardrail
| Turn 1 — Introduce Name | Turn 2 — Recall from Session Memory |
| :---: | :---: |
| ![Memory Turn 1](../snapshots/ebank-bot-memory-turn1-introduce.png) | ![Memory Turn 2](../snapshots/ebank-bot-memory-turn2-recall.png) |

**Strict Off-Topic Guardrail:**

![Off-Topic Guardrail](../snapshots/ebank-bot-offtopic-guardrail.png)

### 3. MCP Tool Execution via REST / Swagger UI
| MCP — Get All Customers | MCP — Create Customer |
| :---: | :---: |
| ![MCP Get All Customers](../snapshots/ebank-bot-mcp-get-all-customers.png) | ![MCP Create Customer](../snapshots/ebank-bot-mcp-create-customer.png) |

| MCP — Get All Bank Accounts | MCP — Create Bank Account |
| :---: | :---: |
| ![MCP Get All Accounts](../snapshots/ebank-bot-mcp-get-all-accounts.png) | ![MCP Create Account](../snapshots/ebank-bot-mcp-create-account.png) |

### 4. Discord Bot Integration (`EbankBot`)
| Discord — Get All Customers | Discord — Get All Bank Accounts |
| :---: | :---: |
| ![Discord Get All Customers](../snapshots/ebank-bot-discord-get-all-customers.png) | ![Discord Get All Accounts](../snapshots/ebank-bot-discord-get-all-accounts.png) |

**Discord — Create Bank Account via MCP:**

![Discord Create Account](../snapshots/ebank-bot-discord-create-account.png)

### 5. Telegram Bot Integration (`@mhyndi_ebank_bot` — Text + Multimodal Vision)
| Telegram — Get All Customers | Telegram — Get All Bank Accounts |
| :---: | :---: |
| ![Telegram Get All Customers](../snapshots/ebank-bot-telegram-get-all-customers.jpg) | ![Telegram Get All Accounts](../snapshots/ebank-bot-telegram-get-all-accounts.jpg) |

| Telegram — Create Bank Account | Telegram — Multimodal Vision (Read Photo → Create Customer via MCP) |
| :---: | :---: |
| ![Telegram Create Account](../snapshots/ebank-bot-telegram-create-account.jpg) | ![Telegram Vision Create Customer](../snapshots/ebank-bot-telegram-vision-create-customer.jpg) |
