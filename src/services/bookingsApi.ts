import { supabase } from '@/services/supabase';
import { Booking, TutorSession } from '@/types/tutoring';

export type BookingWithSession = Booking & {
  sessions: TutorSession;
};

export type CreateBookingData = {
  session_id: number;
  student_id: string;
  topic: string;
};

export const getMyBookings = async (): Promise<BookingWithSession[]> => {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, sessions(*)')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as BookingWithSession[];
};

export const createBooking = async (
  booking: CreateBookingData,
): Promise<Booking> => {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: booking.session_id,
      student_id: booking.student_id,
      topic: booking.topic,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Booking;
};

export const cancelBooking = async (
  bookingId: number,
): Promise<void> => {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) {
    throw new Error(error.message);
  }
};

export const checkInBooking = async (
  bookingId: number,
): Promise<Booking> => {
  const { data, error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId)
    .eq('checked_in', false)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Booking;
};
