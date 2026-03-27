package com.frauddetect.repository;

import com.frauddetect.model.Transaction;
import com.frauddetect.model.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByCardNumberOrderByTimestampDesc(String cardNumber);

    List<Transaction> findByStatus(TransactionStatus status);

    @Query("SELECT t FROM Transaction t WHERE t.cardNumber = :card AND t.timestamp > :since ORDER BY t.timestamp DESC")
    List<Transaction> findRecentByCard(@Param("card") String card, @Param("since") Instant since);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.cardNumber = :card AND t.timestamp > :since")
    long countRecentByCard(@Param("card") String card, @Param("since") Instant since);

    @Query("SELECT t FROM Transaction t WHERE t.cardNumber = :card AND t.timestamp > :since AND t.country <> :country")
    List<Transaction> findDifferentCountryTransactions(
        @Param("card") String card,
        @Param("since") Instant since,
        @Param("country") String country
    );
}
