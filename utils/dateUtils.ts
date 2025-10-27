
/**
 * Gets the date for the Sunday of the week for a given date.
 * @param d The date to find the start of the week for.
 * @returns A new Date object set to the preceding Sunday.
 */
export const getStartOfWeek = (d: Date): Date => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day;
    return new Date(date.setDate(diff));
};

/**
 * Gets an array of 7 Date objects representing the days of the week, starting from the given start date.
 * @param startOfWeek A Date object, which should be a Sunday.
 * @returns An array of 7 Date objects.
 */
export const getDaysOfWeek = (startOfWeek: Date): Date[] => {
    const days = [];
    for (let i = 0; i < 7; i++) {
        const newDate = new Date(startOfWeek);
        newDate.setDate(newDate.getDate() + i);
        days.push(newDate);
    }
    return days;
};

/**
 * Gets an array of Date objects for each day between a start and end date.
 * @param startDate The start date.
 * @param endDate The end date.
 * @returns An array of Date objects.
 */
export const getDaysArray = (startDate: Date, endDate: Date): Date[] => {
    const arr = [];
    for (let dt = new Date(startDate); dt <= endDate; dt.setDate(dt.getDate() + 1)) {
        arr.push(new Date(dt));
    }
    return arr;
};
