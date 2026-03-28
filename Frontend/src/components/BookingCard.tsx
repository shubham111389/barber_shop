import { useMemo, useState } from "react";
import { format } from "date-fns";
import { CalendarClock, MapPin, RefreshCw, Scissors, XCircle } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingsApi, shopsApi } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import SlotPicker, { formatTime } from "@/components/SlotPicker";
import type { Booking, Slot } from "@/types/api";
import { useToast } from "@/hooks/use-toast";

function getShopId(booking: Booking) {
  return typeof booking.shopId === "string" ? booking.shopId : booking.shopId._id;
}

function getBarberId(booking: Booking) {
  return typeof booking.barberId === "string" ? booking.barberId : booking.barberId._id;
}

function getServiceId(booking: Booking) {
  return typeof booking.serviceId === "string" ? booking.serviceId : booking.serviceId._id;
}

function getBookingDate(booking: Booking) {
  return typeof booking.slotId === "string" ? null : booking.slotId.date;
}

const statusClasses: Record<Booking["status"], string> = {
  pending: "border-amber-500/20 bg-amber-500/15 text-amber-300",
  confirmed: "border-emerald-500/20 bg-emerald-500/15 text-emerald-300",
  cancelled: "border-rose-500/20 bg-rose-500/15 text-rose-300",
  completed: "border-sky-500/20 bg-sky-500/15 text-sky-300",
  rejected: "border-rose-500/20 bg-rose-500/15 text-rose-300",
};

const BookingCard = ({ booking }: { booking: Booking }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [rescheduleDate, setRescheduleDate] = useState(
    getBookingDate(booking)?.slice(0, 10) || format(new Date(), "yyyy-MM-dd"),
  );
  const [selectedSlotId, setSelectedSlotId] = useState("");

  const slotsQuery = useQuery({
    queryKey: ["reschedule-slots", booking._id, rescheduleDate],
    queryFn: async () => {
      const response = await shopsApi.slots(getShopId(booking), {
        date: rescheduleDate,
        barberId: getBarberId(booking),
      });
      return response.data;
    },
  });

  const rescheduleSlots = useMemo(
    () => (slotsQuery.data || []).filter((slot) => !slot.isBooked || slot._id === selectedSlotId),
    [selectedSlotId, slotsQuery.data],
  );

  const cancelMutation = useMutation({
    mutationFn: () => bookingsApi.cancel(booking._id),
    onSuccess: async () => {
      toast({ title: "Booking cancelled", description: "The appointment was cancelled successfully." });
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Cancellation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: () =>
      bookingsApi.reschedule(booking._id, {
        newSlotId: selectedSlotId,
        serviceId: getServiceId(booking),
      }),
    onSuccess: async () => {
      toast({ title: "Booking rescheduled", description: "Your appointment has been updated." });
      setSelectedSlotId("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["reschedule-slots", booking._id] }),
      ]);
    },
    onError: (error: Error) => {
      toast({
        title: "Reschedule failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const slot = typeof booking.slotId === "string" ? null : booking.slotId;
  const shop = typeof booking.shopId === "string" ? null : booking.shopId;
  const barber = typeof booking.barberId === "string" ? null : booking.barberId;
  const service = typeof booking.serviceId === "string" ? null : booking.serviceId;
  const canManage = !["cancelled", "completed", "rejected"].includes(booking.status);

  return (
    <Card className="border-border/70 bg-card/90 shadow-[0_18px_40px_rgba(0,0,0,0.24)]">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-xl">{service?.name || "Appointment"}</CardTitle>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {shop?.name || "Barber shop"}
            </span>
            <span className="flex items-center gap-2">
              <Scissors className="h-4 w-4" />
              {barber?.displayName || "Assigned barber"}
            </span>
            {slot ? (
              <span className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4" />
                {format(new Date(slot.date), "EEE, MMM d")} at {formatTime(slot.startMinutes)}
              </span>
            ) : null}
          </div>
        </div>
        <div className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${statusClasses[booking.status]}`}>
          {booking.status}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <div>Address: {shop?.address || "Available in booking details"}</div>
          <div>Price: INR {service?.price ?? booking.price}</div>
        </div>

        {booking.notes ? (
          <div className="rounded-xl border border-border/70 bg-background/60 p-3 text-sm text-muted-foreground">
            Notes: {booking.notes}
          </div>
        ) : null}

        {canManage ? (
          <div className="flex flex-wrap gap-3">
            <Button
              variant="destructive"
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
            >
              <XCircle className="h-4 w-4" />
              {cancelMutation.isPending ? "Cancelling..." : "Cancel"}
            </Button>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <RefreshCw className="h-4 w-4" />
                  Reschedule
                </Button>
              </DialogTrigger>
              <DialogContent className="border-border bg-card text-card-foreground sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>Reschedule booking</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    type="date"
                    value={rescheduleDate}
                    onChange={(event) => {
                      setRescheduleDate(event.target.value);
                      setSelectedSlotId("");
                    }}
                    min={format(new Date(), "yyyy-MM-dd")}
                  />
                  {slotsQuery.isLoading ? (
                    <div className="text-sm text-muted-foreground">Loading available slots...</div>
                  ) : (
                    <SlotPicker
                      slots={rescheduleSlots as Slot[]}
                      selectedSlotId={selectedSlotId}
                      onSelect={setSelectedSlotId}
                    />
                  )}
                  <Button
                    className="w-full"
                    disabled={!selectedSlotId || rescheduleMutation.isPending}
                    onClick={() => rescheduleMutation.mutate()}
                  >
                    {rescheduleMutation.isPending ? "Updating..." : "Confirm new slot"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
};

export default BookingCard;
