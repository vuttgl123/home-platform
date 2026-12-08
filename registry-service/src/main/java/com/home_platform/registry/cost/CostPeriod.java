package com.home_platform.registry.cost;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;

import com.home_platform.common.web.BadRequestException;
import com.home_platform.registry.support.Text;

/**
 * Kỳ xem chi phí: từ đầu tháng {@code from} tới cuối tháng {@code to} (spec Đợt 12, C8). Đầu nào trống thì
 * không chặn đầu đó; trống cả hai là "mọi lúc".
 */
public record CostPeriod(YearMonth from, YearMonth to) {

	/**
	 * @param from dạng {@code yyyy-MM}, trống được
	 * @param to dạng {@code yyyy-MM}, trống được
	 * @throws BadRequestException nếu sai dạng, hoặc {@code to} trước {@code from}
	 */
	public static CostPeriod parse(String from, String to) {
		CostPeriod period = new CostPeriod(month("from", from), month("to", to));
		if (period.from != null && period.to != null && period.to.isBefore(period.from)) {
			throw new BadRequestException("to must not be before from");
		}
		return period;
	}

	/** Tháng của {@code today} và 11 tháng trước đó. */
	public static CostPeriod lastTwelveMonths(LocalDate today) {
		YearMonth last = YearMonth.from(today);
		return new CostPeriod(last.minusMonths(11), last);
	}

	/** Không chặn đầu nào: chỉ khi đó mới tính cả khoản không rõ ngày (C3). */
	public boolean allTime() {
		return this.from == null && this.to == null;
	}

	/** Ngày đầu của kỳ; {@code null} khi không chặn. */
	public LocalDate firstDay() {
		return (this.from != null) ? this.from.atDay(1) : null;
	}

	/** Ngày cuối của kỳ; {@code null} khi không chặn. */
	public LocalDate lastDay() {
		return (this.to != null) ? this.to.atEndOfMonth() : null;
	}

	private static YearMonth month(String name, String text) {
		String value = Text.trimToNull(text);
		if (value == null) {
			return null;
		}
		try {
			return YearMonth.parse(value);
		}
		catch (DateTimeParseException ex) {
			throw new BadRequestException(name + " must look like 2026-01");
		}
	}

}
