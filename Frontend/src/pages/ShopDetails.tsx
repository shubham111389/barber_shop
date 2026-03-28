import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, MapPin, Phone, Scissors } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import SlotPicker from "@/components/SlotPicker";
import StatusView from "@/components/StatusView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { bookingsApi, shopsApi } from "@/services/api";
import type { Barber, Service, Slot } from "@/types/api";

const fallbackImage =
  "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1200&h=800&fit=crop";

const ShopDetails = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedBarberId, setSelectedBarberId] = useState("");
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [notes, setNotes] = useState("");

  const [shopQuery, servicesQuery, barbersQuery] = useQueries({
    queries: [
      {
        queryKey: ["shop", id],
        queryFn: async () => (await shopsApi.detail(id)).data,
        enabled: Boolean(id),
      },
      {
        queryKey: ["services", id],
        queryFn: async () => (await shopsApi.services(id)).data,
        enabled: Boolean(id),
      },
      {
        queryKey: ["barbers", id],
        queryFn: async () => (await shopsApi.barbers(id)).data,
        enabled: Boolean(id),
      },
    ],
  });

  useEffect(() => {
    if (!selectedServiceId && servicesQuery.data?.length) {
      setSelectedServiceId(servicesQuery.data[0]._id);
    }
  }, [selectedServiceId, servicesQuery.data]);

  useEffect(() => {
    if (!selectedBarberId && barbersQuery.data?.length) {
      setSelectedBarberId(barbersQuery.data[0]._id);
    }
  }, [barbersQuery.data, selectedBarberId]);

  const slotsQuery = useQuery({
    queryKey: ["slots", id, selectedDate, selectedBarberId],
    queryFn: async () => {
      const response = await shopsApi.slots(id, {
        date: selectedDate,
        barberId: selectedBarberId,
      });
      return response.data;
    },
    enabled: Boolean(id && selectedDate && selectedBarberId),
  });

  const bookingMutation = useMutation({
    mutationFn: () =>
      bookingsApi.create({
        slotId: selectedSlotId,
        serviceId: selectedServiceId,
        notes,
      }),
    onSuccess: async () => {
      toast({
        title: "Booking confirmed",
        description: "Your appointment request was created successfully.",
      });
      setNotes("");
      setSelectedSlotId("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["slots", id] }),
      ]);
      navigate("/bookings");
    },
    onError: (error: Error) => {
      toast({
        title: "Booking failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const selectedService = useMemo(
    () => servicesQuery.data?.find((service) => service._id === selectedServiceId),
    [selectedServiceId, servicesQuery.data],
  );

  const visibleSlots = useMemo(() => slotsQuery.data || [], [slotsQuery.data]);
  const isLoading = shopQuery.isLoading || servicesQuery.isLoading || barbersQuery.isLoading;
  const hasError = shopQuery.isError || servicesQuery.isError || barbersQuery.isError;

  if (isLoading) {
    return (
      <main className="container py-10">
        <div className="h-[520px] animate-pulse rounded-3xl border border-border/60 bg-card/60" />
      </main>
    );
  }

  if (hasError || !shopQuery.data) {
    return (
      <main className="container py-10">
        <StatusView
          title="Shop details unavailable"
          description={
            shopQuery.error?.message ||
            servicesQuery.error?.message ||
            barbersQuery.error?.message ||
            "We could not load this shop right now."
          }
          action={
            <Button asChild>
              <Link to="/shops">Back to shops</Link>
            </Button>
          }
        />
      </main>
    );
  }

  const shop = shopQuery.data;

  return (
    <main className="container py-10">
      <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-border/70 bg-card/80">
            <img
              src={shop.images?.[0] || fallbackImage}
              alt={shop.name}
              className="h-[320px] w-full object-cover"
            />
          </div>

          <Card className="border-border/70 bg-card/90">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-label text-accent">Shop details</p>
                  <CardTitle className="mt-2 text-3xl">{shop.name}</CardTitle>
                </div>
                <div className="rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm text-accent">
                  {shop.slotDurationMinutes} minute booking slots
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-muted-foreground">
                {shop.description || "Professional barbering and grooming services with live appointment availability."}
              </p>
              <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4" />
                  <span>{[shop.address, shop.city].filter(Boolean).join(", ")}</span>
                </div>
                {shop.phone ? (
                  <div className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-4 w-4" />
                    <span>{shop.phone}</span>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/70 bg-card/90">
              <CardHeader>
                <CardTitle className="text-xl">Services</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {servicesQuery.data?.map((service: Service) => (
                  <div key={service._id} className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="font-medium">{service.name}</div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          {service.description || "Professional service with experienced staff."}
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="font-medium">INR {service.price}</div>
                        <div className="text-muted-foreground">{service.durationMinutes} min</div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/90">
              <CardHeader>
                <CardTitle className="text-xl">Barbers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {barbersQuery.data?.map((barber: Barber) => (
                  <div key={barber._id} className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent">
                        <Scissors className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-medium">{barber.displayName}</div>
                        <div className="text-sm text-muted-foreground">
                          {barber.specialties?.length ? barber.specialties.join(", ") : barber.bio || "Available for bookings"}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <aside>
          <Card className="sticky top-24 border-border/70 bg-card/95 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
            <CardHeader>
              <CardTitle className="text-2xl">Book appointment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium">Service</label>
                <Select value={selectedServiceId} onValueChange={(value) => setSelectedServiceId(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {servicesQuery.data?.map((service) => (
                      <SelectItem key={service._id} value={service._id}>
                        {service.name} - INR {service.price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Barber</label>
                <Select
                  value={selectedBarberId}
                  onValueChange={(value) => {
                    setSelectedBarberId(value);
                    setSelectedSlotId("");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a barber" />
                  </SelectTrigger>
                  <SelectContent>
                    {barbersQuery.data?.map((barber) => (
                      <SelectItem key={barber._id} value={barber._id}>
                        {barber.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    className="pl-10"
                    type="date"
                    value={selectedDate}
                    min={format(new Date(), "yyyy-MM-dd")}
                    onChange={(event) => {
                      setSelectedDate(event.target.value);
                      setSelectedSlotId("");
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Available slots</label>
                {slotsQuery.isLoading ? (
                  <div className="rounded-xl border border-border/70 bg-background/60 p-4 text-sm text-muted-foreground">
                    Loading available slots...
                  </div>
                ) : slotsQuery.isError ? (
                  <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive-foreground">
                    {slotsQuery.error.message}
                  </div>
                ) : (
                  <SlotPicker
                    slots={visibleSlots as Slot[]}
                    selectedSlotId={selectedSlotId}
                    onSelect={setSelectedSlotId}
                  />
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Notes</label>
                <Textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Optional requests for the barber"
                />
              </div>

              {selectedService ? (
                <div className="rounded-2xl border border-accent/20 bg-accent/10 p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Selected service</span>
                    <span className="font-medium">{selectedService.name}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-muted-foreground">Estimated total</span>
                    <span className="font-semibold">INR {selectedService.price}</span>
                  </div>
                </div>
              ) : null}

              <Button
                className="w-full"
                disabled={!selectedServiceId || !selectedBarberId || !selectedSlotId || bookingMutation.isPending}
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate(`/login?redirect=${encodeURIComponent(`/shops/${id}`)}`);
                    return;
                  }
                  bookingMutation.mutate();
                }}
              >
                {bookingMutation.isPending ? "Booking..." : isAuthenticated ? "Book appointment" : "Login to book"}
              </Button>
            </CardContent>
          </Card>
        </aside>
      </section>
    </main>
  );
};

export default ShopDetails;
