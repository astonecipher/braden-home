import { useState, type FormEvent } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Image,
  Users,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Printer,
  Eye,
  ArrowRight,
  X,
  Upload,
  CircleDollarSign,
} from "lucide-react";
import { categories, contact } from "./catalog";
import { Empty, ProjectPhoto, Modal } from "./components";
import {
  currency,
  fileToDataUrl,
  leadStatuses,
  totals,
  uid,
  type BusinessDocument,
  type DocumentKind,
  type Job,
  type Lead,
  type LeadStatus,
  type LineItem,
  type Project,
} from "./domain";
import { useStore } from "./store";
const serviceName = (id: string) =>
  categories.find((c) => c.id === id)?.name ?? "Other";
const nav = [
  ["", "Overview", LayoutDashboard],
  ["leads", "Leads", Users],
  ["projects", "Projects", Image],
  ["jobs", "Jobs & schedule", CalendarDays],
  ["estimates", "Estimates", ClipboardList],
  ["invoices", "Invoices", FileText],
  ["settings", "Settings", Settings],
] as const;
function Heading({
  title,
  desc,
  action,
}: {
  title: string;
  desc: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="admin-heading">
      <div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </header>
  );
}
function Overview() {
  const { state } = useStore();
  const open = state.leads.filter((l) => l.status !== "Completed");
  const due = state.documents
    .filter((d) => d.kind === "Invoice" && d.status !== "Paid")
    .reduce((a, d) => a + totals(d.items, d.discount, d.taxPercent).total, 0);
  return (
    <>
      <Heading
        title="Business overview"
        desc="Manage your projects, inquiries and documents in one place."
      />
      <div className="metric-grid">
        {[
          {
            n: "New leads",
            v: state.leads.filter((l) => l.status === "New").length,
            I: Users,
            to: "leads",
          },
          { n: "Open leads", v: open.length, I: ClipboardList, to: "leads" },
          {
            n: "Active jobs",
            v: state.jobs.filter((j) => j.status !== "Completed").length,
            I: CalendarDays,
            to: "jobs",
          },
          {
            n: "Unpaid invoices",
            v: currency(due),
            I: CircleDollarSign,
            to: "invoices",
          },
        ].map(({ n, v, I, to }) => (
          <Link to={"/admin/" + to} className="metric" key={n}>
            <I size={22} />
            <span>{n}</span>
            <strong>{v}</strong>
          </Link>
        ))}
      </div>
      <div className="admin-grid">
        <div className="panel">
          <h2>Lead pipeline</h2>
          {leadStatuses.map((status) => (
            <div key={status} className="pipeline-row">
              <span>{status}</span>
              <div>
                <i
                  style={{
                    width: state.leads.length
                      ? (state.leads.filter((l) => l.status === status).length /
                          state.leads.length) *
                          100 +
                        "%"
                      : "0%",
                  }}
                />
              </div>
              <b>{state.leads.filter((l) => l.status === status).length}</b>
            </div>
          ))}
          <Link className="text-link" to="/admin/leads">
            Manage leads <ArrowRight size={16} />
          </Link>
        </div>
        <div className="panel">
          <h2>Upcoming jobs</h2>
          {state.jobs.length ? (
            state.jobs
              .filter((j) => j.status !== "Completed")
              .sort((a, b) => a.date.localeCompare(b.date))
              .slice(0, 5)
              .map((j) => (
                <div className="list-row" key={j.id}>
                  <div>
                    <b>{j.title}</b>
                    <small>
                      {j.customer} · {j.date}
                    </small>
                  </div>
                  <span className="pill">{j.status}</span>
                </div>
              ))
          ) : (
            <Empty
              title="No jobs scheduled"
              text="Schedule a job from the jobs page."
            />
          )}
          <Link to="/admin/jobs" className="text-link">
            View jobs <ArrowRight size={16} />
          </Link>
        </div>
      </div>
      <div className="panel">
        <h2>Published projects</h2>
        <div className="mini-projects">
          {state.projects
            .filter((p) => p.published)
            .map((p) => (
              <Link key={p.id} to="/admin/projects">
                <ProjectPhoto project={p} />
                <b>{p.title}</b>
              </Link>
            ))}
        </div>
      </div>
    </>
  );
}
function Leads() {
  const { state, update } = useStore();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);
  const active = state.leads.find((l) => l.id === selected);
  const list = state.leads.filter(
    (l) =>
      (filter === "All" || l.status === filter) &&
      [l.name, l.email, l.city, l.description]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  function setStatus(id: string, status: LeadStatus) {
    update((s) => ({
      ...s,
      leads: s.leads.map((l) => (l.id === id ? { ...l, status } : l)),
    }));
  }
  return (
    <>
      <Heading
        title="Leads"
        desc="Requests submitted from the public estimate form appear here."
        action={
          <Link to="/estimate" className="button orange">
            New demo request <Plus size={16} />
          </Link>
        }
      />
      <div className="panel">
        <div className="toolbar">
          <input
            aria-label="Search leads"
            placeholder="Search leads"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            aria-label="Lead status filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["All", ...leadStatuses].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        {list.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>City</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <b>{l.name}</b>
                      <small>{l.email}</small>
                    </td>
                    <td>{l.services.map(serviceName).join(", ")}</td>
                    <td>{l.city}</td>
                    <td>
                      <select
                        aria-label={"Status for " + l.name}
                        value={l.status}
                        onChange={(e) =>
                          setStatus(l.id, e.target.value as LeadStatus)
                        }
                      >
                        {leadStatuses.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="icon-button"
                        aria-label={"View " + l.name}
                        onClick={() => setSelected(l.id)}
                      >
                        <Eye size={19} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No matching leads"
            text="Create a fictional request from the public website to try the workflow."
          />
        )}
      </div>
      {active && (
        <Modal title={active.name} onClose={() => setSelected(null)}>
          <LeadDetails lead={active} />
          <div className="toolbar">
            <button
              className="button secondary"
              onClick={() => {
                if (
                  confirm("Delete this demo lead?") &&
                  update((s) => ({
                    ...s,
                    leads: s.leads.filter((l) => l.id !== active.id),
                  }))
                )
                  setSelected(null);
              }}
            >
              <Trash2 size={16} /> Delete demo lead
            </button>
            <button className="button orange" onClick={() => setSelected(null)}>
              Done
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function LeadDetails({ lead }: { lead: Lead }) {
  return (
    <div>
      <p>
        {lead.email} · {lead.phone}
      </p>
      <p>
        {lead.address} {lead.city} · {lead.propertyType}
      </p>
      <p>
        <strong>Services:</strong> {lead.services.map(serviceName).join(", ")}
      </p>
      <p>{lead.description}</p>
      <p>
        <strong>Preferred date:</strong> {lead.preferredDate || "Not specified"}
      </p>
      <p>
        <strong>Source:</strong> {lead.source}
      </p>
      <div className="preview-photos">
        {lead.photos.map((s, i) => (
          <div key={i}>
            <img src={s} alt={"Lead photo " + (i + 1)} />
          </div>
        ))}
      </div>
    </div>
  );
}
function ProjectsAdmin() {
  const { state, update } = useStore();
  const [edit, setEdit] = useState<Project | null>(null);
  const newProject = () =>
    setEdit({
      id: uid(),
      title: "",
      category: categories[0].id,
      city: "",
      description: "",
      photos: [],
      published: false,
      featured: false,
      sample: false,
      imageIndex: 0,
    });
  return (
    <>
      <Heading
        title="Project gallery"
        desc="Add real work, select cover photos and publish projects to the public website."
        action={
          <button className="button orange" onClick={newProject}>
            <Plus size={18} /> Add project
          </button>
        }
      />
      <div className="admin-project-grid">
        {state.projects.map((p) => (
          <article key={p.id} className="panel admin-project">
            <ProjectPhoto project={p} />
            <div>
              <div className="row-between">
                <span className={"pill " + (p.published ? "green" : "")}>
                  {p.published ? "Published" : "Draft"}
                </span>
                {p.featured && <span className="pill">Featured</span>}
              </div>
              <h3>{p.title}</h3>
              <p>
                {serviceName(p.category)} · {p.photos.length} photos
              </p>
              <div className="toolbar">
                <button
                  className="button secondary"
                  onClick={() => setEdit(structuredClone(p))}
                >
                  <Pencil size={15} /> Edit
                </button>
                <button
                  className="icon-button"
                  aria-label={"Delete " + p.title}
                  onClick={() => {
                    if (confirm("Delete this demo project?"))
                      update((s) => ({
                        ...s,
                        projects: s.projects.filter((x) => x.id !== p.id),
                      }));
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!state.projects.length && (
        <Empty title="No projects" text="Add a project to build the gallery." />
      )}
      {edit && <ProjectEditor project={edit} close={() => setEdit(null)} />}
    </>
  );
}
function ProjectEditor({
  project,
  close,
}: {
  project: Project;
  close: () => void;
}) {
  const [p, setP] = useState(project);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { update } = useStore();
  const change = <K extends keyof Project>(k: K, v: Project[K]) =>
    setP((old) => ({ ...old, [k]: v }));
  async function add(files: FileList | null) {
    if (!files?.length) return;
    if (p.photos.length + files.length > 8) {
      setError("Maximum 8 photos per project.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const urls = await Promise.all(Array.from(files).map(fileToDataUrl));
      setP((old) => ({
        ...old,
        photos: [
          ...old.photos,
          ...urls.map((src) => ({ src, label: "Project photo" })),
        ],
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }
  function save(e: FormEvent) {
    e.preventDefault();
    if (!p.title.trim() || !p.description.trim()) {
      setError("Title and description are required.");
      return;
    }
    if (p.published && !p.photos.length) {
      setError("Add at least one photo before publishing.");
      return;
    }
    if (
      update((s) => ({
        ...s,
        projects: s.projects.some((x) => x.id === p.id)
          ? s.projects.map((x) => (x.id === p.id ? p : x))
          : [...s.projects, p],
      }))
    )
      close();
  }
  return (
    <Modal
      title={project.title ? "Edit project" : "New project"}
      onClose={close}
    >
      <form onSubmit={save}>
        <label>
          Title
          <input
            value={p.title}
            onChange={(e) => change("title", e.target.value)}
            required
          />
        </label>
        <div className="form-grid">
          <label>
            Category
            <select
              value={p.category}
              onChange={(e) => change("category", e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Location (optional)
            <input
              value={p.city}
              onChange={(e) => change("city", e.target.value)}
            />
          </label>
        </div>
        <label>
          Description
          <textarea
            rows={4}
            value={p.description}
            onChange={(e) => change("description", e.target.value)}
            required
          />
        </label>
        <label className="upload">
          <Upload size={20} />
          <strong>{busy ? "Reading images…" : "Upload project photos"}</strong>
          <small>
            JPEG, PNG or WebP · max 1.5 MB each. First photo is the cover.
          </small>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={busy}
            onChange={(e) => {
              void add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <div className="edit-photos">
          {p.photos.map((photo, i) => (
            <div key={i}>
              <img src={photo.src} alt={photo.label} />
              <label>
                Caption
                <input
                  value={photo.label}
                  onChange={(e) =>
                    change(
                      "photos",
                      p.photos.map((x, n) =>
                        n === i ? { ...x, label: e.target.value } : x,
                      ),
                    )
                  }
                />
              </label>
              <div className="toolbar">
                <button
                  type="button"
                  className="button secondary"
                  disabled={i === 0}
                  onClick={() =>
                    change("photos", [
                      photo,
                      ...p.photos.filter((_, n) => n !== i),
                    ])
                  }
                >
                  Make cover
                </button>
                <button
                  aria-label={"Remove image " + (i + 1)}
                  className="icon-button"
                  type="button"
                  onClick={() =>
                    change(
                      "photos",
                      p.photos.filter((_, n) => n !== i),
                    )
                  }
                >
                  <X size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <label className="check-option">
          <input
            type="checkbox"
            checked={p.published}
            onChange={(e) => change("published", e.target.checked)}
          />{" "}
          Published
        </label>
        <label className="check-option">
          <input
            type="checkbox"
            checked={p.featured}
            onChange={(e) => change("featured", e.target.checked)}
          />{" "}
          Featured on homepage
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button orange" type="submit" disabled={busy}>
          Save project
        </button>
      </form>
    </Modal>
  );
}
function Jobs() {
  const { state, update } = useStore();
  const [job, setJob] = useState<Job | null>(null);
  return (
    <>
      <Heading
        title="Jobs & schedule"
        desc="Create and track local demo work orders."
        action={
          <button
            className="button orange"
            onClick={() =>
              setJob({
                id: uid(),
                title: "",
                customer: "",
                date: "",
                notes: "",
                status: "Scheduled",
              })
            }
          >
            <Plus size={18} /> Schedule job
          </button>
        }
      />
      <div className="panel">
        {state.jobs.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Job</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {[...state.jobs]
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((j) => (
                    <tr key={j.id}>
                      <td>{j.date}</td>
                      <td>{j.title}</td>
                      <td>{j.customer}</td>
                      <td>
                        <span className="pill">{j.status}</span>
                      </td>
                      <td>
                        <button
                          className="icon-button"
                          aria-label={"Edit " + j.title}
                          onClick={() => setJob({ ...j })}
                        >
                          <Pencil size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No scheduled jobs"
            text="Schedule a fictional job to try this workflow."
          />
        )}
      </div>
      {job && (
        <Modal title="Job details" onClose={() => setJob(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                update((s) => ({
                  ...s,
                  jobs: s.jobs.some((x) => x.id === job.id)
                    ? s.jobs.map((x) => (x.id === job.id ? job : x))
                    : [...s.jobs, job],
                }))
              )
                setJob(null);
            }}
          >
            <label>
              Job title
              <input
                required
                value={job.title}
                onChange={(e) => setJob({ ...job, title: e.target.value })}
              />
            </label>
            <label>
              Customer
              <input
                required
                value={job.customer}
                onChange={(e) => setJob({ ...job, customer: e.target.value })}
              />
            </label>
            <label>
              Date
              <input
                type="date"
                required
                value={job.date}
                onChange={(e) => setJob({ ...job, date: e.target.value })}
              />
            </label>
            <label>
              Status
              <select
                value={job.status}
                onChange={(e) =>
                  setJob({ ...job, status: e.target.value as Job["status"] })
                }
              >
                {["Scheduled", "In progress", "Completed"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Notes
              <textarea
                value={job.notes}
                onChange={(e) => setJob({ ...job, notes: e.target.value })}
              />
            </label>
            <div className="toolbar">
              <button className="button orange">Save job</button>
              {state.jobs.some((x) => x.id === job.id) && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => {
                    if (
                      confirm("Delete this demo job?") &&
                      update((s) => ({
                        ...s,
                        jobs: s.jobs.filter((x) => x.id !== job.id),
                      }))
                    )
                      setJob(null);
                  }}
                >
                  Delete job
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
function Documents({ kind }: { kind: DocumentKind }) {
  const { state, update } = useStore();
  const [editing, setEditing] = useState<BusinessDocument | null>(null);
  const [printing, setPrinting] = useState<BusinessDocument | null>(null);
  const docs = state.documents.filter((d) => d.kind === kind);
  const create = () =>
    setEditing({
      id: uid(),
      kind,
      customer: "",
      email: "",
      items: [{ id: uid(), description: "", quantity: 1, rate: 0 }],
      taxPercent: 0,
      discount: 0,
      notes: "",
      createdAt: new Date().toISOString(),
      status: "Draft",
    });
  return (
    <>
      <Heading
        title={kind === "Estimate" ? "Estimates" : "Invoices"}
        desc="Create draft documents, calculate totals and print a local preview. Nothing is sent or charged."
        action={
          <button onClick={create} className="button orange">
            <Plus size={17} /> New {kind.toLowerCase()}
          </button>
        }
      />
      <div className="panel">
        {docs.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Created</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d.id}>
                    <td>{d.customer}</td>
                    <td>{d.createdAt.slice(0, 10)}</td>
                    <td>
                      {currency(
                        totals(d.items, d.discount, d.taxPercent).total,
                      )}
                    </td>
                    <td>
                      <span className="pill">{d.status}</span>
                    </td>
                    <td>
                      <div className="toolbar">
                        <button
                          className="icon-button"
                          onClick={() => setEditing(structuredClone(d))}
                          aria-label={"Edit " + d.customer}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="icon-button"
                          onClick={() => setPrinting(d)}
                          aria-label={"Print " + d.customer}
                        >
                          <Printer size={17} />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={"Delete " + d.customer}
                          onClick={() => {
                            if (confirm("Delete this demo document?"))
                              update((s) => ({
                                ...s,
                                documents: s.documents.filter(
                                  (x) => x.id !== d.id,
                                ),
                              }));
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title={"No " + kind.toLowerCase() + "s yet"}
            text="Create a document using fictional customer details."
          />
        )}
      </div>
      {editing && (
        <DocumentEditor document={editing} close={() => setEditing(null)} />
      )}{" "}
      {printing && (
        <Modal title="Print preview" onClose={() => setPrinting(null)}>
          <div className="printable">
            <h2>{contact.name}</h2>
            <p>
              DEMO {printing.kind.toUpperCase()} · {printing.id.slice(0, 8)}
            </p>
            <p>
              Customer: {printing.customer}
              <br />
              {printing.email}
            </p>
            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {printing.items.map((i) => (
                  <tr key={i.id}>
                    <td>{i.description}</td>
                    <td>{i.quantity}</td>
                    <td>{currency(i.rate)}</td>
                    <td>{currency(i.quantity * i.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Totals d={printing} />
            <p>{printing.notes}</p>
            <p>Prototype only – not a payment request.</p>
          </div>
          <button
            className="button orange no-print"
            onClick={() => window.print()}
          >
            <Printer size={17} /> Print / Save PDF
          </button>
        </Modal>
      )}
    </>
  );
}
function Totals({ d }: { d: BusinessDocument }) {
  const t = totals(d.items, d.discount, d.taxPercent);
  return (
    <div className="totals">
      <div>
        <span>Subtotal</span>
        <b>{currency(t.subtotal)}</b>
      </div>
      <div>
        <span>Discount</span>
        <b>−{currency(t.discount)}</b>
      </div>
      <div>
        <span>Tax</span>
        <b>{currency(t.tax)}</b>
      </div>
      <div className="total">
        <span>Total</span>
        <b>{currency(t.total)}</b>
      </div>
    </div>
  );
}
function DocumentEditor({
  document,
  close,
}: {
  document: BusinessDocument;
  close: () => void;
}) {
  const [d, setD] = useState(document);
  const [error, setError] = useState("");
  const { update } = useStore();
  const editItem = (id: string, k: keyof LineItem, v: string | number) =>
    setD((old) => ({
      ...old,
      items: old.items.map((i) => (i.id === id ? { ...i, [k]: v } : i)),
    }));
  return (
    <Modal title={d.kind + " details"} onClose={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (
            !d.customer.trim() ||
            !d.items.length ||
            d.items.some(
              (i) =>
                !i.description.trim() ||
                i.quantity <= 0 ||
                i.rate < 0 ||
                !Number.isFinite(i.rate) ||
                !Number.isFinite(i.quantity),
            )
          ) {
            setError("Enter a customer and valid line items.");
            return;
          }
          if (
            update((s) => ({
              ...s,
              documents: s.documents.some((x) => x.id === d.id)
                ? s.documents.map((x) => (x.id === d.id ? d : x))
                : [...s.documents, d],
            }))
          )
            close();
        }}
      >
        <div className="form-grid">
          <label>
            Customer
            <input
              value={d.customer}
              required
              onChange={(e) => setD({ ...d, customer: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={d.email}
              onChange={(e) => setD({ ...d, email: e.target.value })}
            />
          </label>
        </div>
        <h3>Line items</h3>
        {d.items.map((i, n) => (
          <div className="line-item" key={i.id}>
            <label>
              Description
              <input
                aria-label={"Description " + (n + 1)}
                value={i.description}
                required
                onChange={(e) => editItem(i.id, "description", e.target.value)}
              />
            </label>
            <label>
              Qty
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={i.quantity}
                onChange={(e) =>
                  editItem(i.id, "quantity", Number(e.target.value))
                }
              />
            </label>
            <label>
              Rate ($)
              <input
                type="number"
                min="0"
                step=".01"
                required
                value={i.rate}
                onChange={(e) => editItem(i.id, "rate", Number(e.target.value))}
              />
            </label>
            <button
              type="button"
              className="icon-button"
              aria-label={"Remove line " + (n + 1)}
              disabled={d.items.length <= 1}
              onClick={() =>
                setD({ ...d, items: d.items.filter((x) => x.id !== i.id) })
              }
            >
              <Trash2 size={17} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="button secondary"
          onClick={() =>
            setD({
              ...d,
              items: [
                ...d.items,
                { id: uid(), description: "", quantity: 1, rate: 0 },
              ],
            })
          }
        >
          <Plus size={16} /> Add line
        </button>
        <div className="form-grid">
          <label>
            Discount ($)
            <input
              type="number"
              step=".01"
              min="0"
              value={d.discount}
              onChange={(e) => setD({ ...d, discount: Number(e.target.value) })}
            />
          </label>
          <label>
            Tax (%)
            <input
              type="number"
              step=".01"
              min="0"
              max="100"
              value={d.taxPercent}
              onChange={(e) =>
                setD({ ...d, taxPercent: Number(e.target.value) })
              }
            />
          </label>
        </div>
        <label>
          Status (demo only)
          <select
            value={d.status}
            onChange={(e) =>
              setD({
                ...d,
                status: e.target.value as BusinessDocument["status"],
              })
            }
          >
            {(d.kind === "Invoice"
              ? ["Draft", "Sent", "Paid"]
              : ["Draft", "Sent", "Approved"]
            ).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Notes
          <textarea
            value={d.notes}
            onChange={(e) => setD({ ...d, notes: e.target.value })}
          />
        </label>
        <Totals d={d} />
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="button orange">Save {d.kind.toLowerCase()}</button>
      </form>
    </Modal>
  );
}
function AdminSettings() {
  const { reset } = useStore();
  return (
    <>
      <Heading
        title="Settings"
        desc="Configuration and prototype data controls."
      />
      <div className="panel">
        <h2>Business details</h2>
        <p>{contact.name}</p>
        <p>
          {contact.phone} · {contact.email}
        </p>
        <p className="muted">
          Service categories and contact details currently live in
          src/catalog.ts. A production content API can replace this
          configuration.
        </p>
      </div>
      <div className="panel">
        <h2>Demo storage</h2>
        <p>
          Data only exists in this browser. Resetting removes local demo leads,
          jobs, estimates and edits to the gallery.
        </p>
        <button
          className="button secondary"
          onClick={() => {
            if (confirm("Reset all local demo data?")) reset();
          }}
        >
          Reset demo data
        </button>
      </div>
    </>
  );
}
export default function Admin() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          BRADEN’S<span>.</span>
          <small>BUSINESS PORTAL</small>
        </Link>
        <div className="demo-label">LOCAL DEMO</div>
        <nav aria-label="Business navigation">
          {nav.map(([p, t, I]) => (
            <NavLink key={p} to={"/admin" + (p ? "/" + p : "")} end={!p}>
              <I size={19} />
              {t}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="back-site">
          <ArrowLeft size={17} /> Public website
        </Link>
      </aside>
      <main id="main" className="admin-main">
        <div className="admin-top">
          <span>Business management</span>
          <Link to="/" className="text-link">
            View site <ArrowRight size={15} />
          </Link>
        </div>
        <div className="admin-content">
          <div className="form-notice">
            <strong>Prototype — not authenticated.</strong> Use fictional
            details only; all changes stay in this browser. No real emails,
            scheduling or payments.
          </div>
          <Routes>
            <Route index element={<Overview />} />
            <Route path="leads" element={<Leads />} />
            <Route path="projects" element={<ProjectsAdmin />} />
            <Route path="jobs" element={<Jobs />} />
            <Route
              path="estimates"
              element={<Documents kind="Estimate" key="estimate" />}
            />
            <Route
              path="invoices"
              element={<Documents kind="Invoice" key="invoice" />}
            />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="*" element={<Overview />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
