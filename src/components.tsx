import { useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CircleParking,
  Hammer,
  House,
  PaintRoller,
  Paintbrush,
  Wrench,
  X,
  Camera,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Project } from "./domain";
import { asset, categories, type ServiceCategory } from "./catalog";
export const icons = {
  paint: PaintRoller,
  home: House,
  brush: Paintbrush,
  wrench: Wrench,
  hammer: Hammer,
  tools: Wrench,
  building: Building2,
  parking: CircleParking,
};
export function Photo({
  index,
  className = "",
  alt,
}: {
  index: number;
  className?: string;
  alt: string;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={"photo photo-" + index + " " + className}
      style={{
        backgroundImage: `url("${asset(["framing-2.jpg", "deck-repair-1.jpg", "framing-1.jpg", "parking-1.jpg"][index] ?? "deck-repair-1.jpg")}")`,
      }}
    />
  );
}
export function ProjectPhoto({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  return project.photos.length ? (
    <img
      className={"project-image " + className}
      src={project.photos[0].src}
      alt={project.photos[0].label || project.title}
    />
  ) : (
    <div
      className={"photo " + className}
      role="img"
      aria-label="No project photo added yet"
    >
      <Camera size={24} />
    </div>
  );
}
export function ServiceCard({ service }: { service: ServiceCategory }) {
  const Icon = icons[service.icon as keyof typeof icons] || Wrench;
  return (
    <Link to={"/services/" + service.id} className="service-card">
      <div className="service-icon">
        <Icon size={25} />
      </div>
      <div>
        <h3>{service.name}</h3>
        <p>{service.intro}</p>
      </div>
      <ArrowUpRight size={20} className="card-arrow" />
    </Link>
  );
}
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link to={"/projects/" + project.id} className="project-card">
      <div className="project-photo-wrap">
        <ProjectPhoto project={project} />
        {project.sample && <span className="sample-tag">Illustrative</span>}
      </div>
      <div className="project-card-body">
        <span className="eyebrow small">
          {categories.find((c) => c.id === project.category)?.name ?? "Project"}
        </span>
        <h3>{project.title}</h3>
        <p>{project.city}</p>
        <ArrowUpRight size={19} />
      </div>
    </Link>
  );
}
export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="inner-hero">
      <div className="wrap">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
export function Cta() {
  return (
    <section className="cta">
      <div className="wrap cta-in">
        <div>
          <h2>Let's tackle your next project.</h2>
          <p>Tell us what you need done. We'll help you take the next step.</p>
        </div>
        <Link to="/estimate" className="button button-dark">
          Request an estimate <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="check-list">
      {items.map((item) => (
        <li key={item}>
          <Check size={18} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <Camera size={30} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const el = ref.current;
    el?.focus();
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = bodyOverflow;
      previous?.focus();
    };
  }, []);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        ref={ref}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          }
          if (e.key === "Tab") {
            const focusables = Array.from(
              ref.current?.querySelectorAll<HTMLElement>(
                "button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled])",
              ) ?? [],
            );
            const first = focusables[0],
              last = focusables.at(-1);
            if (
              e.shiftKey &&
              (document.activeElement === first ||
                document.activeElement === ref.current)
            ) {
              e.preventDefault();
              last?.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first?.focus();
            }
          }
        }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
