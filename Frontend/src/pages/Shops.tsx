import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import ShopCard from "@/components/ShopCard";
import StatusView from "@/components/StatusView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { shopsApi } from "@/services/api";

const Shops = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(initialSearch);

  const filters = useMemo(
    () => ({
      search: searchParams.get("search") || undefined,
      city: searchParams.get("city") || undefined,
    }),
    [searchParams],
  );

  const shopsQuery = useQuery({
    queryKey: ["shops", filters],
    queryFn: async () => {
      const response = await shopsApi.list(filters);
      return response.data;
    },
  });

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (search.trim()) {
      nextParams.set("search", search.trim());
    } else {
      nextParams.delete("search");
    }
    setSearchParams(nextParams);
  }

  return (
    <main className="container py-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-label text-accent">Discover</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Browse barber shops</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Search nearby grooming studios, compare services, and jump straight into live slot booking.
          </p>
        </div>
        <form className="flex w-full max-w-xl gap-3" onSubmit={submitSearch}>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search by shop name, address, or city"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
      </div>

      {shopsQuery.isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-[360px] animate-pulse rounded-2xl border border-border/60 bg-card/60" />
          ))}
        </div>
      ) : shopsQuery.isError ? (
        <StatusView title="Unable to load shops" description={shopsQuery.error.message} />
      ) : shopsQuery.data?.length ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shopsQuery.data.map((shop) => (
            <ShopCard key={shop._id} shop={shop} />
          ))}
        </div>
      ) : (
        <StatusView
          title="No shops found"
          description="Try a different search term or clear the filters to see all active barber shops."
        />
      )}
    </main>
  );
};

export default Shops;
