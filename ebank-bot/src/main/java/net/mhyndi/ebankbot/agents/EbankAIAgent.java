package net.mhyndi.ebankbot.agents;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

@Service
public class EbankAIAgent {
    private ChatClient chatClient;

    public EbankAIAgent(ChatClient.Builder chatClient,
                        SessionService sessionService,
                        ToolCallbackProvider tools) {
        this.chatClient = chatClient
                .defaultSystem("""
                        You are the E-Bank AI Assistant. You ONLY assist with E-Bank customers and bank account operations using the available MCP tools.

                        Rules:
                        1. Always use the provided tools and conversation context for real data. Never invent customer details, IDs, or account balances.
                        2. Before creating a new customer or bank account, ask the user if any required information is missing.
                        3. Present lists and customer/account details clearly and concisely.
                        4. For ANY off-topic request (anything unrelated to E-Bank customers or bank accounts), output ONLY this exact sentence and STOP immediately with zero extra words:
                        I am an E-Bank AI assistant and I can only assist with customer and bank account operations.

                        Example:
                        User: suggest something to eat
                        Assistant: I am an E-Bank AI assistant and I can only assist with customer and bank account operations.
                        """)
                .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
                .defaultTools(tools)
                .build();
    }

    public String chat(String query) {
        return chat(query, "default");
    }

    public String chat(String query, String sessionId) {
        return chatClient.prompt(query)
                .advisors(SessionAdvisors.session(sessionId))
                .call()
                .content();
    }

    public String chat(Prompt prompt) {
        return chat(prompt, "default");
    }

    public String chat(Prompt prompt, String sessionId) {
        return chatClient.prompt(prompt)
                .advisors(SessionAdvisors.session(sessionId))
                .call()
                .content();
    }

    public Flux<String> chatStream(String query) {
        return chatStream(query, "default");
    }

    public Flux<String> chatStream(String query, String sessionId) {
        return chatClient.prompt(query)
                .advisors(SessionAdvisors.session(sessionId))
                .stream()
                .content();
    }

    public Flux<String> chatStream(Prompt prompt) {
        return chatStream(prompt, "default");
    }

    public Flux<String> chatStream(Prompt prompt, String sessionId) {
        return chatClient.prompt(prompt)
                .advisors(SessionAdvisors.session(sessionId))
                .stream()
                .content();
    }
}
