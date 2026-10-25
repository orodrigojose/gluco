package dev.rodrigojse.api.infrastructure.configuration;

import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfig {

    @Bean DirectExchange requestedExchange() {
        return new DirectExchange("glucose.analysis.requested");
    }

    @Bean Queue requestedQueue() {
        return QueueBuilder.durable("analysis.requested")
                .deadLetterExchange("")
                .deadLetterRoutingKey("analysis.requested.dlq")
                .build();
    }

    @Bean Binding requestedBinding() {
        return BindingBuilder.bind(requestedQueue()).to(requestedExchange()).with("requested");
    }

    @Bean FanoutExchange completedExchange() {
        return new FanoutExchange("glucose.analysis.completed");
    }

    @Bean Queue completedRegisterQueue() {
        return QueueBuilder.durable("copmleted.register")
                .deadLetterExchange("")
                .deadLetterRoutingKey("completed.register.dlq")
                .build();
    }

    @Bean Binding registerBinding() {
        return BindingBuilder.bind(completedRegisterQueue()).to(completedExchange());
    }

    @Bean MessageConverter jsonConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
