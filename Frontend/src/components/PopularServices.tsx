import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const services = [
  { name: "Haircut", image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&h=500&fit=crop" },
  { name: "Beard Trim", image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=400&h=500&fit=crop" },
  { name: "Manicure", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=500&fit=crop" },
  { name: "Facial", image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=500&fit=crop" },
  { name: "Hair Color", image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=500&fit=crop" },
  { name: "Massage", image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=500&fit=crop" },
];

const PopularServices = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisible(true),
      { threshold: 0.15 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-20 md:py-32">
      <div className="container">
        <h2
          className={`text-section mb-12 transition-all duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
          }`}
        >
          Popular services
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {services.map((svc, i) => (
            <Link
              key={svc.name}
              to={`/shops?search=${encodeURIComponent(svc.name)}`}
              className={`group relative overflow-hidden rounded-lg border border-border hover:border-foreground transition-all duration-700 ${
                visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: visible ? `${i * 80 + 100}ms` : "0ms" }}
            >
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={svc.image}
                  alt={svc.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 via-black/20 to-transparent">
                <span className="text-primary-foreground font-medium text-base mix-blend-difference">
                  {svc.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularServices;
