package dev.rodrigojse.api.application.analysis.port.output;

import dev.rodrigojse.api.interfaces.http.analysis.dto.AnalysisRequestedDTO;

public interface AnalysisRequestPublisher {
    void publishRequested(AnalysisRequestedDTO message);
}
