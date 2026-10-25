package dev.rodrigojse.api.interfaces.http.analysis;

import dev.rodrigojse.api.interfaces.http.analysis.dto.AnalysisRequestedDTO;
import dev.rodrigojse.api.application.analysis.usecase.RequestAnalysisUseCase;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/analyze")
@RequiredArgsConstructor
public class AnalyzeController {
    private final RequestAnalysisUseCase requestAnalysisUseCase;


    @PostMapping()
    public ResponseEntity<AnalysisRequestedDTO> analyze(@RequestBody  AnalysisRequestedDTO dto) {
        requestAnalysisUseCase.execute(dto);
        return ResponseEntity.accepted().body(dto);
    }
}
