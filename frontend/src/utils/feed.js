// Feed is only recorded at the first and last collection of the day.
const FEED_SHIFTS = ['8:30 AM', '3:30 PM'];

export const isFeedShift = (shift) => FEED_SHIFTS.includes(shift);
