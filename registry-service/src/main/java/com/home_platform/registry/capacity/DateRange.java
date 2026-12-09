package com.home_platform.registry.capacity;

import java.time.LocalDate;

/**
 * Một khoảng ngày, gồm cả hai đầu.
 *
 * @param to ngày cuối; {@code null} là không có ngày cuối
 */
public record DateRange(LocalDate from, LocalDate to) {
}
