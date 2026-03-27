package com.frauddetect.controller;

import com.frauddetect.model.Transaction;
import com.frauddetect.model.TransactionStatus;
import com.frauddetect.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")  // wide open for now, should lock down before prod
public class TransactionController {

    private final TransactionService service;

    public TransactionController(TransactionService service) {
        this.service = service;
    }

    /**
     * Submit a new transaction for fraud analysis.
     * Returns the transaction with fraud score and status (APPROVED/FLAGGED/BLOCKED).
     */
    @PostMapping
    public ResponseEntity<Transaction> processTransaction(@Valid @RequestBody Transaction tx) {
        Transaction result = service.processTransaction(tx);
        // return different HTTP codes so the frontend can show the right UI without parsing the body
        HttpStatus status = switch (result.getStatus()) {
            case BLOCKED -> HttpStatus.FORBIDDEN;
            case FLAGGED -> HttpStatus.OK;
            default -> HttpStatus.CREATED;
        };
        return ResponseEntity.status(status).body(result);
    }

    /** Get all transactions. */
    @GetMapping
    public List<Transaction> getAll() {
        return service.findAll();
    }

    /** Get a transaction by ID. */
    @GetMapping("/{id}")
    public ResponseEntity<Transaction> getById(@PathVariable Long id) {
        return service.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    /** Get transactions for a specific card. */
    @GetMapping("/card/{cardNumber}")
    public List<Transaction> getByCard(@PathVariable String cardNumber) {
        return service.findByCard(cardNumber);
    }

    /** Get transactions by status (APPROVED, FLAGGED, BLOCKED). */
    @GetMapping("/status/{status}")
    public List<Transaction> getByStatus(@PathVariable TransactionStatus status) {
        return service.findByStatus(status);
    }

    /** Dashboard analytics — summary for last N hours (default: 24). */
    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics(@RequestParam(defaultValue = "24") int hours) {  // 24h default feels right for a daily overview
        return service.getAnalytics(hours);
    }
}
