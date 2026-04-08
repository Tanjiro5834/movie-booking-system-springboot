package com.nathaniel.movie_booking_system.util;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.function.Supplier;

public class ObjectGetter {
    public static <T> T findByIdOrThrow(JpaRepository<T, Long> repository, Long id, String entityName) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException(entityName + " not found with ID: " + id));
    }
}
