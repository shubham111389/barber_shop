import { Search, MapPin } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const categories = [
  "Hair", "Barber", "Nails", "Skin care", "Brows and lashes", "Massage", "Makeup", "Wellness and spa",
];

const Hero = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (city.trim()) params.set("city", city.trim());
    navigate(`/shops?${params.toString()}`);
  }

  return (
    <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source
          src="https://booksy-public.s3.amazonaws.com/horizontal_.webm"
          type="video/webm"
        />
      </video>

      <div className="absolute inset-0 bg-black/40" />

      <div className="relative z-10 w-full max-w-3xl mx-auto px-6 text-center">
        <div className="overflow-hidden mb-6">
          <h1
            className="text-display text-primary-foreground animate-mask-up"
          >
            Be brave
          </h1>
        </div>

        <p
          className="text-body text-primary-foreground/80 mb-10 opacity-0 animate-fade-up"
          style={{ animationDelay: "200ms" }}
        >
          Discover and book trusted barber shops near you
        </p>

        <div
          className="opacity-0 animate-scale-in"
          style={{ animationDelay: "400ms" }}
        >
          <form
            onSubmit={handleSearch}
            className="relative flex items-center bg-primary-foreground/10 backdrop-blur-[32px] border border-primary-foreground/20 rounded-full h-[72px] px-6 gap-4 max-w-2xl mx-auto"
          >
            <Search className="text-primary-foreground/60 shrink-0" size={22} />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search services or businesses"
              className="flex-1 bg-transparent text-primary-foreground placeholder:text-primary-foreground/50 text-lg outline-none"
            />
            <div className="hidden sm:flex items-center gap-2 border-l border-primary-foreground/20 pl-4">
              <MapPin className="text-primary-foreground/60" size={18} />
              <input
                type="text"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="Location"
                className="bg-transparent text-primary-foreground placeholder:text-primary-foreground/50 text-sm outline-none w-28"
              />
            </div>
          </form>
        </div>

        <div
          className="flex flex-wrap justify-center gap-3 mt-8 opacity-0 animate-fade-up"
          style={{ animationDelay: "600ms" }}
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => navigate(`/shops?search=${encodeURIComponent(cat)}`)}
              className="px-5 py-2.5 rounded-full border border-primary-foreground/25 text-primary-foreground/90 text-sm font-medium 
                         hover:bg-primary-foreground/10 transition-all duration-200 active:scale-[0.97]"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
