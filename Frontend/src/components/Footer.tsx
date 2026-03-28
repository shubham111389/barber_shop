import { Link } from "react-router-dom";

const footerLinks = {
  Company: [
    { label: "About", to: "/" },
    { label: "Careers", to: "/" },
    { label: "Press", to: "/" },
    { label: "Blog", to: "/" },
  ],
  Support: [
    { label: "Help Center", to: "/" },
    { label: "Safety", to: "/" },
    { label: "Terms", to: "/" },
    { label: "Privacy", to: "/" },
  ],
  Community: [
    { label: "Browse Shops", to: "/shops" },
    { label: "My Bookings", to: "/bookings" },
    { label: "Register", to: "/register" },
  ],
};

const Footer = () => (
  <footer className="border-t py-16">
    <div className="container">
      <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <span className="text-2xl font-bold tracking-tight">booksy</span>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            The world's leading marketplace for beauty and wellness booking.
          </p>
        </div>

        {Object.entries(footerLinks).map(([heading, links]) => (
          <div key={heading}>
            <h4 className="mb-4 text-label text-muted-foreground">{heading}</h4>
            <ul className="space-y-3">
              {links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-foreground transition-colors hover:text-muted-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-12 border-t pt-8 text-sm text-muted-foreground">
        Copyright {new Date().getFullYear()} Booksy. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
