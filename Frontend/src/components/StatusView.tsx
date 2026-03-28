import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

interface StatusViewProps {
  title: string;
  description: string;
  action?: ReactNode;
}

const StatusView = ({ title, description, action }: StatusViewProps) => (
  <div className="rounded-2xl border border-border/70 bg-card/80 p-8 text-center shadow-sm">
    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
      <AlertCircle className="h-5 w-5" />
    </div>
    <h2 className="text-xl font-semibold">{title}</h2>
    <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">{description}</p>
    {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
  </div>
);

export default StatusView;
