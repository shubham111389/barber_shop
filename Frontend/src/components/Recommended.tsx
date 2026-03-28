import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star, ChevronRight, ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { shopsApi } from "@/services/api";

const fallbackImage =
  "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=640&h=427&fit=crop";

const Recommended = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const shopsQuery = useQuery({
    queryKey: ["recommended-shops"],
    queryFn: async () => {
      const response = await shopsApi.list({ limit: 8 });
      return response.data;
    },
  });

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setVisible(true),
      { threshold: 0.15, rootMargin: "0px" },
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  const scroll = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} className="py-20 md:py-32">
      <div className="container">
        <div className="mb-10 flex items-end justify-between">
          <h2
            className={`text-section transition-all duration-700 ${
              visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            Recommended
          </h2>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:border-foreground active:scale-95"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:border-foreground active:scale-95"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
          style={{ scrollbarWidth: "none" }}
        >
          {(shopsQuery.data || []).map((shop, index) => (
            <Link
              to={`/shops/${shop._id}`}
              key={shop._id}
              className={`group flex-none w-[300px] cursor-pointer transition-all duration-700 ${
                visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
              style={{ transitionDelay: visible ? `${index * 80}ms` : "0ms" }}
            >
              <div className="relative overflow-hidden rounded-lg border border-border transition-colors duration-300 group-hover:border-foreground">
                <img
                  src={shop.images?.[0] || fallbackImage}
                  alt={shop.name}
                  className="h-[200px] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute right-3 top-3 rounded-md bg-foreground/80 px-2.5 py-1 text-xs font-semibold text-primary-foreground backdrop-blur-sm">
                  Live
                </div>
              </div>

              <div className="mt-3">
                <h3 className="truncate text-base font-medium">{shop.name}</h3>
                <p className="mt-1 truncate text-sm text-muted-foreground">{shop.address}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, starIndex) => (
                      <Star key={starIndex} size={12} className="fill-foreground text-foreground" />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">{shop.city || "Open for booking"}</span>
                </div>
                <span className="mt-2 inline-block text-xs text-muted-foreground text-label">Book now</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Recommended;
