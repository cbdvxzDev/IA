package com.example.aidemo.controller;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:80",
        "http://localhost",
        "http://frontend"
})
public class ChatController {

    private final ChatClient chatClient;

    public ChatController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping(value = "/chat", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> chat(@RequestParam("message") String message) {
        return this.chatClient.prompt()
                .user(message)
                .stream()
                .content()
                .map(token -> token
                        .replaceAll(" {2,}", " ")
                        .replaceAll(" ([.,;:!?])", "$1")
                        .replaceAll("\\*\\*", "")
                        .replaceAll("#+ ", "")
                );
    }
}