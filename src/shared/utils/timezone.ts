/**
 * Timezone utility functions for GMT+7 (Vietnam timezone)
 */

/**
 * Get current date in GMT+7 timezone
 * @returns Date object adjusted to GMT+7
 */
export function getGMT7Date(): Date {
  const now = new Date();
  // Convert to GMT+7 (7 hours = 7 * 60 * 60 * 1000 milliseconds)
  const gmt7Offset = 7 * 60 * 60 * 1000;
  const utcTime = now.getTime() + now.getTimezoneOffset() * 60 * 1000;
  return new Date(utcTime + gmt7Offset);
}

/**
 * Get start of day (00:00:00) in GMT+7 timezone
 * @param date Optional date, defaults to current date
 * @returns Date object set to start of day in GMT+7
 */
export function getGMT7StartOfDay(date?: Date): Date {
  const targetDate = date ? new Date(date) : new Date();
  const gmt7Offset = 7 * 60 * 60 * 1000;
  const utcTime = targetDate.getTime() + targetDate.getTimezoneOffset() * 60 * 1000;
  const gmt7Date = new Date(utcTime + gmt7Offset);
  
  // Set to start of day in GMT+7
  gmt7Date.setHours(0, 0, 0, 0);
  
  return gmt7Date;
}

/**
 * Get tomorrow's date in GMT+7 timezone
 * @returns Date object for tomorrow in GMT+7
 */
export function getGMT7Tomorrow(): Date {
  const tomorrow = getGMT7Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow;
}

/**
 * Get yesterday's date in GMT+7 timezone
 * @returns Date object for yesterday in GMT+7
 */
export function getGMT7Yesterday(): Date {
  const yesterday = getGMT7Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);
  return yesterday;
}

/**
 * Convert any date to GMT+7 timezone
 * @param date Date to convert
 * @returns Date object adjusted to GMT+7
 */
export function toGMT7(date: Date): Date {
  const gmt7Offset = 7 * 60 * 60 * 1000;
  const utcTime = date.getTime() + date.getTimezoneOffset() * 60 * 1000;
  return new Date(utcTime + gmt7Offset);
}

/**
 * Get date only (YYYY-MM-DD) in GMT+7 timezone
 * @param date Optional date, defaults to current date
 * @returns Date string in YYYY-MM-DD format
 */
export function getGMT7DateOnly(date?: Date): string {
  const targetDate = date ? toGMT7(date) : getGMT7Date();
  const dateStr = targetDate.toISOString().split('T')[0];
  return dateStr || '';
}

/**
 * Create a Date object for a specific date in GMT+7
 * @param year Year
 * @param month Month (1-12)
 * @param day Day
 * @returns Date object in GMT+7
 */
export function createGMT7Date(year: number, month: number, day: number): Date {
  // Create date in GMT+7 context
  const date = new Date(year, month - 1, day, 0, 0, 0, 0);
  return toGMT7(date);
}

/**
 * Lấy khoảng thời gian bắt đầu và kết thúc của 1 ngày (GMT+7)
 * Trả về đối tượng chứa ngày bắt đầu và ngày kết thúc để sử dụng trong các truy vấn
 */
export function getTodayDateRange(date: Date): { start: Date; end: Date } {
  const todayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);
  
  return {
    start: todayStart,
    end: todayEnd,
  };
}