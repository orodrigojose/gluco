package dev.rodrigojse.api.application.analysis.usecase;

import dev.rodrigojse.api.application.analysis.port.output.AnalysisRequestPublisher;
import dev.rodrigojse.api.interfaces.http.analysis.dto.AnalysisRequestedDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RequestAnalysisUseCase {
    private final AnalysisRequestPublisher publisher;

    public void execute(AnalysisRequestedDTO message) {
        publisher.publishRequested(message);
    }
}
