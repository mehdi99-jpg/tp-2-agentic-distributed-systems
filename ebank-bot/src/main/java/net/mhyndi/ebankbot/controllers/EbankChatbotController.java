package net.mhyndi.ebankbot.controllers;

import net.mhyndi.ebankbot.agents.EbankAIAgent;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;

@RestController
public class EbankChatbotController {
    private EbankAIAgent ebankAIAgent;

    public EbankChatbotController(EbankAIAgent ebankAIAgent) {
        this.ebankAIAgent = ebankAIAgent;
    }

    @GetMapping(value = "/chat", produces = MediaType.TEXT_PLAIN_VALUE)
    public String chat(
            @RequestParam(name = "query", defaultValue = "Hello") String query,
            @RequestParam(name = "sessionId", defaultValue = "default") String sessionId) {
        return ebankAIAgent.chat(query, sessionId);
    }

    @GetMapping(value = "/chatStream", produces = MediaType.TEXT_PLAIN_VALUE)
    public Flux<String> chatStream(
            @RequestParam(name = "query", defaultValue = "Hello") String query,
            @RequestParam(name = "sessionId", defaultValue = "default") String sessionId) {
        return ebankAIAgent.chatStream(query, sessionId);
    }
}
