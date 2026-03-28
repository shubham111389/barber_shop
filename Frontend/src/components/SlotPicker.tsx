import { cn } from "@/lib/utils";
import type { Slot } from "@/types/api";

function formatTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(mins).padStart(2, "0")} ${suffix}`;
}

interface SlotPickerProps {
  slots: Slot[];
  selectedSlotId?: string;
  onSelect: (slotId: string) => void;
}

const SlotPicker = ({ slots, selectedSlotId, onSelect }: SlotPickerProps) => {
  if (!slots.length) {
    return (
      <div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
        No slots found for this date.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {slots.map((slot) => {
        const disabled = slot.isBooked;
        return (
          <button
            key={slot._id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(slot._id)}
            className={cn(
              "rounded-xl border px-4 py-3 text-left text-sm transition-all",
              disabled
                ? "cursor-not-allowed border-border/60 bg-muted/30 text-muted-foreground line-through opacity-60"
                : "border-border bg-background hover:border-accent hover:bg-accent/10",
              selectedSlotId === slot._id && !disabled && "border-accent bg-accent/15 text-foreground shadow-sm",
            )}
          >
            <div className="font-medium">{formatTime(slot.startMinutes)}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              {disabled ? "Booked" : `${slot.durationMinutes} min`}
            </div>
          </button>
        );
      })}
    </div>
  );
};

export { formatTime };
export default SlotPicker;
