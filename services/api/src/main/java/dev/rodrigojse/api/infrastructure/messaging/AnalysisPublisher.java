package dev.rodrigojse.api.infrastructure.messaging;

import dev.rodrigojse.api.application.analysis.port.output.AnalysisRequestPublisher;
import dev.rodrigojse.api.interfaces.http.analysis.dto.AnalysisRequestedDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AnalysisPublisher implements AnalysisRequestPublisher {
    private final RabbitTemplate rabbit;

    public void publishRequested(AnalysisRequestedDTO msg) {
        rabbit.convertAndSend("glucose.analysis.requested", "requested", msg,
        m -> {
            m.getMessageProperties().setMessageId(msg.messageId().toString());
            m.getMessageProperties().setDeliveryMode(MessageDeliveryMode.PERSISTENT);
            return m;
        });
    }

}
