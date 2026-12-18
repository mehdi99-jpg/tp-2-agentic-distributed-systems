package net.mhyndi.ebankbot.controllers;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EbankChatbotController {
    private ChatClient chatClient;

    public EbankChatbotController(ChatClient.Builder chatClient, SessionService sessionService) {
        this.chatClient = chatClient
                .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
                .build();
    }

    @GetMapping("/chat")
    public String chat(
            @RequestParam(name = "query", defaultValue = "Hello") String query,
            @RequestParam(name = "sessionId", defaultValue = "default") String sessionId) {
        return chatClient.prompt(query)
                .advisors(SessionAdvisors.session(sessionId))
                .call()
                .content();
    }
}
