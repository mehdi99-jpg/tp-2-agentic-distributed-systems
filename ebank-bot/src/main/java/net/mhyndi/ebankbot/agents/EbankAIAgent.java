package net.mhyndi.ebankbot.agents;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.stereotype.Service;

@Service
public class EbankAIAgent {
    private ChatClient chatClient;

    public EbankAIAgent(ChatClient.Builder chatClient, SessionService sessionService) {
        this.chatClient = chatClient
                .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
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
}
