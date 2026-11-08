package com.aileads.assistant;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AiLeadsAssistantApplication {
    public static void main(String[] args) {
        SpringApplication.run(AiLeadsAssistantApplication.class, args);
    }
}

