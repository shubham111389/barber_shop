import { Link } from "react-router-dom";
import { MapPin, Phone, Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Shop } from "@/types/api";

const fallbackImage =
  "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=1200&h=800&fit=crop";

const ShopCard = ({ shop }: { shop: Shop }) => (
  <Card className="overflow-hidden border-border/70 bg-card/90 shadow-[0_18px_60px_rgba(0,0,0,0.24)]">
    <div className="aspect-[16/10] overflow-hidden">
      <img
        src={shop.images?.[0] || fallbackImage}
        alt={shop.name}
        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        loading="lazy"
      />
    </div>
    <CardContent className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold">{shop.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {shop.description || "Premium grooming, styling, and self-care services."}
          </p>
        </div>
        <div className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-accent">
          {shop.slotDurationMinutes} min slots
        </div>
      </div>

      <div className="mt-4 space-y-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <span>{[shop.address, shop.city].filter(Boolean).join(", ")}</span>
        </div>
        {shop.phone ? (
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            <span>{shop.phone}</span>
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Scissors className="h-4 w-4" />
          <span>Live availability</span>
        </div>
        <Button asChild>
          <Link to={`/shops/${shop._id}`}>View details</Link>
        </Button>
      </div>
    </CardContent>
  </Card>
);

export default ShopCard;
