import { TutorSession } from "@/types/tutoring";
import { BookingWithSession } from "@/services/bookingsApi";

const toMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);


    if (
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59 
    ) {
        return -1;
    }

    return hours * 60 + minutes;
};

export const hasConflict = (
    session: TutorSession,
    bookings: BookingWithSession[],
    excludeBookingId?: number,
): boolean => {
    const newStart = toMinutes(session.start_time);
    const newEnd = toMinutes(session.end_time);

    if (newStart < 0 || newEnd <= newStart) {
        return false;
    }

    return bookings.some((booking) => {
        if (booking.id === excludeBookingId) {
            return false;
        }

        const existingSession = booking.sessions;

        if (existingSession.day !== session.day) {
            return false;
        }

        const existingStart = toMinutes(existingSession.start_time);
        const existingEnd = toMinutes(existingSession.end_time);

        if (existingStart < 0 || existingEnd <= existingStart) {
            return false;
        }

        return (
            newStart < existingEnd &&
            existingStart < newEnd
        );
    });
};
