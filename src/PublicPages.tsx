import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Facebook,
  Mail,
  MapPin,
  Phone,
  Search,
} from "lucide-react";
import { areas, categories, contact, slug } from "./catalog";
import {
  CheckList,
  Cta,
  Empty,
  PageIntro,
  Photo,
  ProjectCard,
  ProjectPhoto,
  ServiceCard,
} from "./components";
import { useStore } from "./store";
export function Services() {
  const [query, setQuery] = useState("");
  const filtered = categories.filter((c) =>
    [c.name, c.intro, ...c.items]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <PageIntro
        eyebrow="OUR SERVICES"
        title="Care for every corner of your property."
        description="Explore our painting, home improvement, repair and commercial maintenance services."
      />
      <section className="section wrap">
        <div className="search-field">
          <Search size={19} />
          <input
            aria-label="Search services"
            placeholder="Search a service..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <p className="muted">
          Photos show actual Braden’s projects, not necessarily examples of each
          listed service.
        </p>
        <div className="service-list">
          {filtered.map((c) => (
            <article key={c.id} className="service-detail-card">
              <Photo index={c.photo} alt={c.name + " related project photo"} />
              <div>
                <h2>
                  <Link to={"/services/" + c.id}>{c.name}</Link>
                </h2>
                <p>{c.intro}</p>
                <CheckList items={c.items} />
                <Link
                  to={"/estimate?service=" + c.id}
                  className="button orange"
                >
                  Request an estimate <ArrowRight size={17} />
                </Link>
              </div>
            </article>
          ))}
        </div>
        {!filtered.length && (
          <Empty
            title="No matching services"
            text="Try a different search or contact us about your project."
          />
        )}
        <p className="muted">
          Electrical, plumbing and popcorn ceiling work are subject to project
          assessment and applicable licensing and safety requirements.
        </p>
      </section>
      <Cta />
    </>
  );
}
export function ServiceDetail() {
  const { id } = useParams();
  const category = categories.find((c) => c.id === id);
  if (!category) return <NotFound />;
  return (
    <>
      <PageIntro
        eyebrow="OUR SERVICES"
        title={category.name}
        description={category.intro}
      />
      <section className="wrap section split">
        <div>
          <Link to="/services" className="text-link">
            <ArrowLeft size={16} /> All services
          </Link>
          <h2>How we can help</h2>
          <CheckList items={category.items} />
          <Link
            to={"/estimate?service=" + category.id}
            className="button orange"
          >
            Request an estimate <ArrowRight size={17} />
          </Link>
          <p className="muted">
            All work is subject to an assessment, confirmed scope, and any
            applicable licensing and safety requirements.
          </p>
        </div>
        <div>
          <Photo
            index={category.photo}
            className="large-photo"
            alt="Photo from a Braden’s project"
          />
          <p className="muted">
            From Braden’s project gallery; not necessarily an example of this
            service.
          </p>
        </div>
      </section>
      <Cta />
    </>
  );
}
export function Areas() {
  return (
    <>
      <PageIntro
        eyebrow="SERVICE AREAS"
        title="Local service across East Tennessee."
        description="Serving Knoxville, surrounding communities and locations in between. Contact us to confirm availability at your address."
      />
      <section className="section wrap">
        <div className="area-page-grid">
          {areas.map((a) => (
            <Link
              key={a}
              className="area-card"
              to={"/service-areas/" + slug(a)}
            >
              <MapPin size={28} />
              <div>
                <h2>{a}</h2>
                <span>Tennessee</span>
              </div>
              <ArrowRight size={20} />
            </Link>
          ))}
        </div>
      </section>
      <Cta />
    </>
  );
}
export function AreaDetail() {
  const { id } = useParams();
  const city = areas.find((a) => slug(a) === id);
  if (!city) return <NotFound />;
  return (
    <>
      <PageIntro
        eyebrow="SERVICE AREAS"
        title={city + ", Tennessee"}
        description={`Discuss your painting, repair, maintenance or striping project in ${city} and nearby communities.`}
      />
      <section className="section wrap">
        <Link to="/service-areas" className="text-link">
          <ArrowLeft size={16} /> All service areas
        </Link>
        <h2>Explore our services</h2>
        <div className="service-grid">
          {categories.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
        <p className="muted">
          Service availability is confirmed based on address, scope and
          scheduling.
        </p>
        <Link
          to={"/estimate?city=" + encodeURIComponent(city)}
          className="button orange"
        >
          Request an estimate in {city} <ArrowRight size={17} />
        </Link>
      </section>
    </>
  );
}
export function Projects() {
  const { state } = useStore();
  const [filter, setFilter] = useState("all");
  const visible = state.projects.filter(
    (p) => p.published && (filter === "all" || p.category === filter),
  );
  return (
    <>
      <PageIntro
        eyebrow="PROJECT GALLERY"
        title="Recent projects."
        description="Explore real project photos and work in progress shared by Braden’s."
      />
      <section className="section wrap">
        <div className="filters" aria-label="Project categories">
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All projects
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={filter === c.id ? "active" : ""}
              onClick={() => setFilter(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
        {visible.length ? (
          <div className="project-grid">
            {visible.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        ) : (
          <Empty
            title="No projects in this category"
            text="New projects will appear when published."
          />
        )}
        <p className="muted">
          Project photos are from Braden’s Facebook posts. Locations are not
          disclosed unless approved.
        </p>
      </section>
      <Cta />
    </>
  );
}
export function ProjectDetail() {
  const { id } = useParams();
  const { state } = useStore();
  const p = state.projects.find((p) => p.id === id && p.published);
  if (!p) return <NotFound />;
  return (
    <>
      <PageIntro
        eyebrow={p.sample ? "ILLUSTRATIVE PROJECT" : "PROJECT GALLERY"}
        title={p.title}
        description={p.city}
      />
      <section className="section wrap split">
        <div>
          <Link to="/projects" className="text-link">
            <ArrowLeft size={16} /> Back to projects
          </Link>
          <h2>About the project</h2>
          <p>{p.description}</p>
          {p.sample && (
            <p className="muted">
              This is an illustrative example, not a completed customer project.
            </p>
          )}
          <Link
            className="button orange"
            to={"/estimate?service=" + p.category}
          >
            Request a similar project <ArrowRight size={17} />
          </Link>
        </div>
        <ProjectPhoto project={p} className="large-photo" />
      </section>
      {p.photos.length > 1 && (
        <section className="wrap section photo-grid">
          {p.photos.slice(1).map((photo, i) => (
            <figure key={i}>
              <img src={photo.src} alt={photo.label || "Project photo"} />
              <figcaption>{photo.label}</figcaption>
            </figure>
          ))}
        </section>
      )}
      <Cta />
    </>
  );
}
export function About() {
  return (
    <>
      <PageIntro
        eyebrow="ABOUT BRADEN'S"
        title="Quality work. Honest service."
        description="A local painting and home maintenance business serving the Greater Knoxville area."
      />
      <section className="section wrap split">
        <div>
          <h2>One business for a range of property needs.</h2>
          <p>
            Braden’s Painting & Home Maintenance helps homeowners and businesses
            with painting, small repairs, deck restoration, property maintenance
            and striping.
          </p>
          <p>
            Whether you need a fresh coat of paint or help working through a
            maintenance list, tell us what you have in mind. We can discuss the
            scope and provide an estimate.
          </p>
          <Link to="/estimate" className="button orange">
            Tell us about your project <ArrowRight size={17} />
          </Link>
        </div>
        <Photo
          index={1}
          className="large-photo"
          alt="Deck repair work in progress"
        />
      </section>
      <Cta />
    </>
  );
}
export function Reviews() {
  return (
    <>
      <PageIntro
        eyebrow="CUSTOMER FEEDBACK"
        title="Your experience matters."
        description="Honest feedback helps local customers make informed decisions."
      />
      <section className="section wrap">
        <div className="panel">
          <h2>Find customer feedback on Facebook</h2>
          <p>
            We're building our online project and review collection. Visit our
            Facebook business page to see updates and available feedback.
          </p>
          <a
            href={contact.facebook}
            target="_blank"
            rel="noreferrer"
            className="button orange"
          >
            <Facebook size={18} /> Visit Facebook <ArrowRight size={17} />
          </a>
          <p className="muted">
            No invented testimonials or star ratings are displayed.
          </p>
        </div>
      </section>
    </>
  );
}
export function Contact() {
  return (
    <>
      <PageIntro
        eyebrow="CONTACT"
        title="Let’s talk about your project."
        description="Reach out by phone, email, Facebook or through the estimate form."
      />
      <section className="section wrap contact-grid">
        <div className="panel">
          <h2>Get in touch</h2>
          <a className="contact-item" href={contact.phoneHref}>
            <Phone />
            <span>
              <small>Phone</small>
              {contact.phone}
            </span>
          </a>
          <a className="contact-item" href={"mailto:" + contact.email}>
            <Mail />
            <span>
              <small>Email</small>
              {contact.email}
            </span>
          </a>
          <a
            className="contact-item"
            href={contact.facebook}
            target="_blank"
            rel="noreferrer"
          >
            <Facebook />
            <span>
              <small>Facebook</small>Braden’s Painting & Home Maintenance
            </span>
          </a>
          <div className="contact-item">
            <MapPin />
            <span>
              <small>Service area</small>
              {contact.location}
            </span>
          </div>
        </div>
        <div className="panel dark-panel">
          <h2>Have a project in mind?</h2>
          <p>
            Tell us about the work and attach photos to help us understand the
            scope.
          </p>
          <Link to="/estimate" className="button orange">
            Get a free estimate <ArrowRight size={17} />
          </Link>
          <Link to="/schedule" className="button outline-light">
            Request an appointment
          </Link>
        </div>
      </section>
    </>
  );
}
export function NotFound() {
  return (
    <section className="wrap section">
      <h1>Page not found</h1>
      <p>The page you're looking for isn't available.</p>
      <Link to="/" className="button orange">
        Back to home
      </Link>
    </section>
  );
}
