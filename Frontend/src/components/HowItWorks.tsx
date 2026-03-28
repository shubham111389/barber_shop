import { useEffect, useRef, useState } from "react";
import { Search, CalendarCheck, Sparkles } from "lucide-react";

const steps = [
  {
    num: "01",
    title: "Find your pro",
    desc: "Browse thousands of top-rated beauty and wellness professionals in your area.",
    icon: Search,
  },
  {
    num: "02",
    title: "Book instantly",
    desc: "Choose a service, pick a time, and book — all in under a minute.",
    icon: CalendarCheck,
  },
  {
    num: "03",
    title: "Look amazing",
    desc: "Show up, relax, and enjoy a premium experience tailored to you.",
    icon: Sparkles,
  },
];

const HowItWorks = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisible(true),
      { threshold: 0.2 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-20 md:py-32 bg-surface-alt">
      <div className="container">
        <h2
          className={`text-section mb-16 transition-all duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
          }`}
        >
          How it works
        </h2>

        <div className="grid md:grid-cols-3 gap-12 md:gap-8">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className={`transition-all duration-700 ${
                  visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: visible ? `${i * 100 + 200}ms` : "0ms" }}
              >
                {/* Step Number */}
                <span className="text-[4rem] font-bold leading-none text-foreground/[0.08] block mb-4">
                  {step.num}
                </span>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-foreground flex items-center justify-center">
                    <Icon size={18} className="text-primary-foreground" />
                  </div>
                  <h3 className="text-card-title">{step.title}</h3>
                </div>

                <p className="text-muted-foreground text-body max-w-sm">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
