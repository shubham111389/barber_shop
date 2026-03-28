import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const DownloadApp = () => {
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
    <section id="download" ref={ref} className="py-20 md:py-32 bg-foreground text-primary-foreground">
      <div className="container">
        <div
          className={`max-w-2xl mx-auto text-center transition-all duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <h2 className="text-section mb-6">Book your next transformation</h2>
          <p className="text-primary-foreground/70 text-body mb-10">
            Download the app and discover beauty & wellness professionals wherever you are.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="hero" size="lg">
              Download for iOS
            </Button>
            <Button variant="hero-outline" size="lg">
              Download for Android
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DownloadApp;
