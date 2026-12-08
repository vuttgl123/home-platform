package com.home_platform.registry.cost;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import java.time.YearMonth;

import com.home_platform.common.web.BadRequestException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/** Kỳ xem chi phí (spec Đợt 12, C8). */
class CostPeriodTests {

	@Test
	void parsesBothEnds() {
		CostPeriod period = CostPeriod.parse("2026-01", "2026-02");
		assertThat(period.firstDay()).isEqualTo(LocalDate.of(2026, 1, 1));
		assertThat(period.lastDay()).isEqualTo(LocalDate.of(2026, 2, 28));
		assertThat(period.allTime()).isFalse();
	}

	@Test
	void blankEndsAreOpen() {
		assertThat(CostPeriod.parse(null, " ").allTime()).isTrue();
		CostPeriod since = CostPeriod.parse("2026-01", "");
		assertThat(since.allTime()).isFalse();
		assertThat(since.lastDay()).isNull();
	}

	@ParameterizedTest
	@CsvSource({ "2026-13, 2026-14", "26-01, 2026-02", "2026-01-01, 2026-02", "2026-02, 2026-01" })
	void badFormatAndReversedAre400(String from, String to) {
		assertThatThrownBy(() -> CostPeriod.parse(from, to)).isInstanceOf(BadRequestException.class);
	}

	@Test
	void lastTwelveMonthsEndsThisMonth() {
		assertThat(CostPeriod.lastTwelveMonths(LocalDate.of(2026, 11, 27)))
			.isEqualTo(new CostPeriod(YearMonth.of(2025, 12), YearMonth.of(2026, 11)));
	}

}
