import { useQuery } from "@tanstack/react-query";
import BookingCard from "@/components/BookingCard";
import StatusView from "@/components/StatusView";
import { bookingsApi } from "@/services/api";

const Bookings = () => {
  const bookingsQuery = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const response = await bookingsApi.listUser();
      return response.data;
    },
  });

  return (
    <main className="container py-10">
      <div className="mb-8">
        <p className="text-label text-accent">Profile</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">My bookings</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Review upcoming appointments, check past visits, and handle cancellations or reschedules.
        </p>
      </div>

      {bookingsQuery.isLoading ? (
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-56 animate-pulse rounded-2xl border border-border/60 bg-card/60" />
          ))}
        </div>
      ) : bookingsQuery.isError ? (
        <StatusView title="Unable to load bookings" description={bookingsQuery.error.message} />
      ) : bookingsQuery.data?.length ? (
        <div className="space-y-5">
          {bookingsQuery.data.map((booking) => (
            <BookingCard key={booking._id} booking={booking} />
          ))}
        </div>
      ) : (
        <StatusView
          title="No bookings yet"
          description="Once you book an appointment, it will show up here with options to cancel or reschedule."
        />
      )}
    </main>
  );
};

export default Bookings;
