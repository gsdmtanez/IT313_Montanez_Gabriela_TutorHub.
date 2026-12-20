
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';

import {
  getMyBookings,
  createBooking,
  cancelBooking,
  checkInBooking,
  CreateBookingData,
} from '@/services/bookingsApi';

export const useBookings = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const queryKey = ['bookings', user?.id];

  const bookingsQuery = useQuery({
    queryKey,
    queryFn: getMyBookings,
    enabled: !!user?.id,
    staleTime: 1000 * 60,
  });

  const invalidateBookings = async () => {
    await queryClient.invalidateQueries({
      queryKey: ['bookings'],
    });
  };

  // Create booking
  const bookMutation = useMutation({
    mutationFn: (booking: CreateBookingData) =>
      createBooking(booking),

    onSuccess: invalidateBookings,
  });

  // Cancel booking
  const cancelMutation = useMutation({
    mutationFn: (bookingId: number) =>
      cancelBooking(bookingId),

    onSuccess: invalidateBookings,
  });

  // Check in booking
  const checkInMutation = useMutation({
    mutationFn: (bookingId: number) =>
      checkInBooking(bookingId),

    onSuccess: invalidateBookings,
  });

  return {
    bookings: bookingsQuery.data ?? [],
    loading: bookingsQuery.isLoading,
    error: bookingsQuery.error?.message ?? null,
    refreshBookings: bookingsQuery.refetch,

    bookSession: bookMutation.mutateAsync,
    cancelBooking: cancelMutation.mutateAsync,
    checkInBooking: checkInMutation.mutateAsync,

    bookingLoading: bookMutation.isPending,
    cancelLoading: cancelMutation.isPending,
    checkInLoading: checkInMutation.isPending,

    bookingError: bookMutation.error?.message ?? null,
    cancelError: cancelMutation.error?.message ?? null,
    checkInError: checkInMutation.error?.message ?? null,
  };
};
