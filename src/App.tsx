import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Facebook,
  Mail,
  MapPin,
  Menu,
  PaintRoller,
  Phone,
  X,
  CalendarCheck,
  ShieldCheck,
  Home,
  Building2,
  ArrowUpRight,
} from "lucide-react";
import { areas, asset, categories, contact, slug } from "./catalog";
import { Cta, ProjectCard, ServiceCard } from "./components";
import { useStore } from "./store";
import {
  Services,
  ServiceDetail,
  Areas,
  AreaDetail,
  Projects,
  ProjectDetail,
  About,
  Reviews,
  Contact,
  NotFound,
} from "./PublicPages";
import Estimate from "./Estimate";
import Admin from "./Admin";
import Customer from "./Customer";
const navigation = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/projects", "Projects"],
  ["/service-areas", "Service areas"],
  ["/about", "About"],
  ["/contact", "Contact"],
];
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Braden's home">
      <div className="brand-mark">
        <PaintRoller size={26} />
      </div>
      <div>
        <strong>
          BRADEN’S<span>.</span>
        </strong>
        <small>PAINTING & HOME MAINTENANCE</small>
      </div>
    </Link>
  );
}
function Header() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <header className="header">
      <div className="topbar">
        <div className="wrap topbar-in">
          <span>
            <MapPin size={13} />
            {contact.location}
          </span>
          <div>
            <a href={contact.phoneHref}>
              <Phone size={13} />
              {contact.phone}
            </a>
            <a
              href={contact.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <Facebook size={15} />
            </a>
          </div>
        </div>
      </div>
      <div className="wrap nav-bar">
        <Brand />
        <nav aria-label="Main navigation" className={open ? "nav open" : "nav"}>
          {navigation.map(([to, t]) => (
            <NavLink key={to} to={to} end={to === "/"}>
              {t}
            </NavLink>
          ))}
          <Link to="/estimate" className="button orange nav-mobile">
            Free estimate <ArrowRight size={16} />
          </Link>
        </nav>
        <Link to="/estimate" className="button orange nav-cta">
          Free estimate <ArrowRight size={17} />
        </Link>
        <button
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="menu-button"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Footer() {
  return (
    <footer>
      <div className="wrap footer-grid">
        <div>
          <Brand />
          <p>
            Painting, improvements and property care across the Greater
            Knoxville area.
          </p>
          <a href={contact.facebook} target="_blank" rel="noreferrer">
            <Facebook size={16} /> Find us on Facebook
          </a>
        </div>
        <div>
          <h4>Explore</h4>
          {navigation.slice(1).map(([to, t]) => (
            <Link key={to} to={to}>
              {t}
            </Link>
          ))}
          <Link to="/reviews">Reviews</Link>
        </div>
        <div>
          <h4>Get in touch</h4>
          <a href={contact.phoneHref}>
            <Phone size={15} />
            {contact.phone}
          </a>
          <a href={"mailto:" + contact.email}>
            <Mail size={15} />
            {contact.email}
          </a>
          <p>
            <MapPin size={15} />
            {contact.location}
          </p>
          <Link to="/estimate">
            Request a free estimate <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>
          © {new Date().getFullYear()} Braden’s Painting & Home Maintenance.
        </span>
        <div>
          <Link to="/customer">Customer demo</Link>
          <Link to="/admin">Business portal demo</Link>
        </div>
      </div>
      <div className="wrap demo-foot">
        Preview site · Facebook project photography · Forms save locally only.
        Do not enter real customer information.
      </div>
    </footer>
  );
}
function HomePage() {
  const { state } = useStore();
  const projects = state.projects
    .filter((p) => p.published && p.featured)
    .slice(0, 3);
  return (
    <>
      <section className="hero">
        <div
          className="hero-photos"
          aria-label="Photographs of Braden’s project work"
        >
          <div
            className="hero-primary"
            style={{ backgroundImage: `url("${asset("deck-repair-1.jpg")}")` }}
          />
          <div className="hero-secondary">
            <div
              style={{ backgroundImage: `url("${asset("parking-1.jpg")}")` }}
            />
            <div
              style={{ backgroundImage: `url("${asset("framing-3.jpg")}")` }}
            />
          </div>
        </div>
        <div className="wrap hero-content">
          <div className="eyebrow hero-eyebrow">
            <span /> KNOXVILLE, TENNESSEE
          </div>
          <h1>
            Quality work.
            <br />
            Honest service.
            <br />
            <em>Dependable results.</em>
          </h1>
          <p>
            From a fresh coat of paint to a complete property refresh, we're
            here to help keep your home or business looking its best.
          </p>
          <div className="hero-actions">
            <Link className="button orange button-large" to="/estimate">
              Get a free estimate <ArrowRight size={20} />
            </Link>
            <Link className="button outline-light button-large" to="/services">
              Explore services <ChevronRight size={19} />
            </Link>
          </div>
          <a className="hero-phone" href={contact.phoneHref}>
            <Phone size={16} /> {contact.phone}
          </a>
        </div>
      </section>
      <section className="trust-band">
        <div className="wrap trust-grid">
          <div>
            <Home />
            <span>
              Residential care<small>Inside and out</small>
            </span>
          </div>
          <div>
            <Building2 />
            <span>
              Commercial services<small>Business & rental properties</small>
            </span>
          </div>
          <div>
            <CalendarCheck />
            <span>
              Project estimates<small>Tell us what you need</small>
            </span>
          </div>
          <div>
            <ShieldCheck />
            <span>
              Clear communication<small>From start to finish</small>
            </span>
          </div>
        </div>
      </section>
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <div className="eyebrow">WHAT WE DO</div>
            <h2>One call. A wide range of services.</h2>
          </div>
          <Link className="text-link" to="/services">
            All services <ArrowRight size={17} />
          </Link>
        </div>
        <div className="service-grid">
          {categories.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>
      <section className="section tint">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <div className="eyebrow">PROJECT GALLERY</div>
              <h2>Real projects. Real work.</h2>
              <p>Explore recent work shared by Braden’s on Facebook.</p>
            </div>
            <Link to="/projects" className="text-link">
              View gallery <ArrowRight size={17} />
            </Link>
          </div>
          {projects.length ? (
            <div className="project-grid">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          ) : (
            <p>New projects coming soon.</p>
          )}
        </div>
      </section>
      <section className="section wrap areas-home">
        <div>
          <div className="eyebrow">LOCAL SERVICE</div>
          <h2>Serving Knoxville and beyond.</h2>
          <p>
            From the city to the surrounding communities, we're ready to discuss
            your painting, maintenance or repair needs.
          </p>
          <Link to="/service-areas" className="text-link">
            Explore service areas <ArrowRight size={17} />
          </Link>
        </div>
        <div className="area-chips">
          {areas.map((a) => (
            <Link to={"/service-areas/" + slug(a)} key={a}>
              <MapPin size={16} />
              {a}
              <ChevronRight size={15} />
            </Link>
          ))}
        </div>
      </section>
      <section className="section tint">
        <div className="wrap process">
          <div>
            <div className="eyebrow">HOW IT WORKS</div>
            <h2>Simple from the first conversation.</h2>
          </div>
          {[
            [
              "01",
              "Tell us what you need",
              "Share a description and photos of your project.",
            ],
            [
              "02",
              "Get an estimate",
              "We'll discuss scope, options and next steps.",
            ],
            [
              "03",
              "Plan your project",
              "Agree on details and schedule the work.",
            ],
          ].map(([n, t, d]) => (
            <div key={n}>
              <span>{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>
      <Cta />
    </>
  );
}
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}
function Public() {
  return (
    <>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetail />} />
          <Route path="/service-areas" element={<Areas />} />
          <Route path="/service-areas/:id" element={<AreaDetail />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/estimate" element={<Estimate />} />
          <Route path="/schedule" element={<Estimate scheduling />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
export default function App() {
  const { error, clearError } = useStore();
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById("main");
          if (main) {
            main.tabIndex = -1;
            main.focus();
          }
        }}
      >
        Skip to content
      </a>
      <ScrollToTop />
      {error && (
        <div role="alert" className="global-error">
          {error}
          <button onClick={clearError} aria-label="Dismiss error">
            <X />
          </button>
        </div>
      )}
      <Routes>
        <Route path="/admin/*" element={<Admin />} />
        <Route path="/customer" element={<Customer />} />
        <Route path="/*" element={<Public />} />
      </Routes>
    </>
  );
}
