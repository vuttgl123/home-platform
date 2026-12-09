package com.home_platform.registry.occupancy;

/**
 * Ba phép tính theo ngày trên {@code reg_occupancy} (spec Đợt 13, H4), để mọi câu đếm dùng chung một
 * định nghĩa. Mỗi hàm nhận {@code alias} của bảng ({@code ""} là cột trần) và trả một điều kiện SQL.
 */
public final class StaySql {

	private StaySql() {
	}

	/**
	 * Người đã nhận chỗ và đang ở ngày {@code :today}: không tính lượt chờ nhận, lượt đã hủy; lượt đã
	 * nhận mà quá hạn trả vẫn là đang ở.
	 */
	public static String living(String alias) {
		String a = prefix(alias);
		return "(" + a + "stage NOT IN ('PLANNED', 'CANCELLED') AND " + a + "start_date <= :today AND ("
				+ a + "end_date IS NULL OR " + a + "end_date >= :today OR " + a + "stage = 'ACTIVE'))";
	}

	/**
	 * Lượt giữ chỗ ở ít nhất một ngày trong {@code [:from, :to]} ({@code :to} null là không có ngày
	 * cuối): mọi lượt trừ lượt đã hủy; lượt đã nhận mà quá hạn trả ({@code end_date < :today}) giữ chỗ
	 * không giới hạn cho tới khi xác nhận trả.
	 */
	public static String holdingBetween(String alias) {
		String a = prefix(alias);
		return "(" + a + "stage <> 'CANCELLED' AND (:to IS NULL OR " + a + "start_date <= :to) AND (" + a
				+ "end_date IS NULL OR " + a + "end_date >= :from OR (" + a + "stage = 'ACTIVE' AND " + a
				+ "end_date < :today)))";
	}

	/**
	 * Lượt còn hiệu lực ngày {@code :today} (chặn xoá người, xoá địa điểm): đang chờ nhận hoặc đã
	 * nhận, hoặc lượt chưa hủy còn ngày ở từ hôm nay trở đi.
	 */
	public static String live(String alias) {
		String a = prefix(alias);
		return "(" + a + "stage IN ('PLANNED', 'ACTIVE') OR (" + a + "stage <> 'CANCELLED' AND (" + a
				+ "end_date IS NULL OR " + a + "end_date >= :today)))";
	}

	private static String prefix(String alias) {
		return alias.isEmpty() ? "" : alias + ".";
	}

}
