import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, Camera, X, Phone, Mail } from "lucide-react";
import { areas, categories, contact } from "./catalog";
import { PageIntro } from "./components";
import { fileToDataUrl, uid, validateLead, type Lead } from "./domain";
import { useStore } from "./store";
function localToday() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export default function Estimate({
  scheduling = false,
}: {
  scheduling?: boolean;
}) {
  const [params] = useSearchParams();
  const { update } = useStore();
  const preset = params.get("service");
  const initialService =
    preset && categories.some((c) => c.id === preset) ? [preset] : [];
  const [lead, setLead] = useState<
    Omit<Lead, "id" | "createdAt" | "status" | "source">
  >({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: params.get("city") || "",
    propertyType: "Residential",
    services: initialService,
    description: "",
    preferredDate: "",
    photos: [],
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  function field<K extends keyof typeof lead>(key: K, value: (typeof lead)[K]) {
    setLead((l) => ({ ...l, [key]: value }));
  }
  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setPhotoError("");
    if (lead.photos.length + files.length > 3) {
      setPhotoError("Choose up to 3 demo photos.");
      return;
    }
    setBusy(true);
    try {
      const next = await Promise.all(Array.from(files).map(fileToDataUrl));
      setLead((l) => ({ ...l, photos: [...l.photos, ...next] }));
    } catch (e) {
      setPhotoError(e instanceof Error ? e.message : "Unable to read photos.");
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const issues = validateLead(lead);
    if (scheduling && !lead.preferredDate)
      issues.push("Choose a preferred date.");
    if (lead.preferredDate && lead.preferredDate < localToday())
      issues.push("Choose today or a future date.");
    setErrors(issues);
    if (issues.length) return;
    if (
      update((s) => ({
        ...s,
        leads: [
          {
            ...lead,
            id: uid(),
            createdAt: new Date().toISOString(),
            status: "New",
            source: scheduling ? "Appointment request" : "Website estimate",
          },
          ...s.leads,
        ],
      }))
    )
      setSaved(true);
  }
  return (
    <>
      <PageIntro
        eyebrow={scheduling ? "APPOINTMENT REQUEST" : "FREE ESTIMATE"}
        title={
          scheduling
            ? "Request a time to discuss your project."
            : "Tell us what you need done."
        }
        description="Share a few details about your property and we'll be able to discuss the next steps."
      />
      <section className="section wrap estimate-layout">
        <div className="panel form-panel">
          {saved ? (
            <div className="success-state" role="status">
              <CheckCircle2 size={54} />
              <h2>Demo request saved.</h2>
              <p>
                Your request is now visible in the local business portal. No
                email was sent and no appointment has been booked.
              </p>
              <Link to="/admin/leads" className="button orange">
                View demo leads <ArrowRight size={17} />
              </Link>
              <Link to="/" className="text-link">
                Return home
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="form-notice">
                <strong>Prototype only.</strong> Use fictional details. Requests
                are stored in this browser; they are not sent to James.
              </div>
              <h2>Project details</h2>
              <fieldset>
                <legend>Property type</legend>
                <div className="radio-row">
                  {(["Residential", "Commercial"] as const).map((t) => (
                    <label
                      key={t}
                      className={
                        lead.propertyType === t ? "choice selected" : "choice"
                      }
                    >
                      <input
                        type="radio"
                        name="property"
                        checked={lead.propertyType === t}
                        onChange={() => field("propertyType", t)}
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="form-grid">
                <label>
                  Full name *
                  <input
                    value={lead.name}
                    onChange={(e) => field("name", e.target.value)}
                    autoComplete="name"
                    required
                    placeholder="Jane Example"
                  />
                </label>
                <label>
                  Email *
                  <input
                    type="email"
                    value={lead.email}
                    onChange={(e) => field("email", e.target.value)}
                    autoComplete="email"
                    required
                    placeholder="jane@example.com"
                  />
                </label>
                <label>
                  Phone *
                  <input
                    type="tel"
                    value={lead.phone}
                    onChange={(e) => field("phone", e.target.value)}
                    autoComplete="tel"
                    required
                    placeholder="(555) 123-4567"
                  />
                </label>
                <label>
                  City or ZIP code *
                  <input
                    list="cities"
                    value={lead.city}
                    onChange={(e) => field("city", e.target.value)}
                    required
                    placeholder="Knoxville"
                  />
                  <datalist id="cities">
                    {areas.map((a) => (
                      <option key={a} value={a} />
                    ))}
                  </datalist>
                </label>
              </div>
              <label>
                Project address (optional)
                <input
                  value={lead.address}
                  onChange={(e) => field("address", e.target.value)}
                  autoComplete="street-address"
                  placeholder="Street address"
                />
              </label>
              <fieldset>
                <legend>Services needed *</legend>
                <div className="check-grid">
                  {[
                    ...categories.map((c) => ({ id: c.id, name: c.name })),
                    { id: "other", name: "Other / multiple projects" },
                  ].map((c) => (
                    <label key={c.id} className="check-option">
                      <input
                        type="checkbox"
                        checked={lead.services.includes(c.id)}
                        onChange={(e) =>
                          field(
                            "services",
                            e.target.checked
                              ? [...lead.services, c.id]
                              : lead.services.filter((x) => x !== c.id),
                          )
                        }
                      />
                      {c.name}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label>
                Project description *
                <textarea
                  value={lead.description}
                  onChange={(e) => field("description", e.target.value)}
                  rows={5}
                  required
                  placeholder="Describe the work, approximate size and any important details."
                />
              </label>
              <label>
                Preferred date {scheduling ? "*" : "(optional)"}
                <input
                  type="date"
                  value={lead.preferredDate}
                  min={localToday()}
                  onChange={(e) => field("preferredDate", e.target.value)}
                />
              </label>
              <label className="upload">
                <Camera size={23} />
                <strong>
                  {busy ? "Reading photos…" : "Add project photos"}
                </strong>
                <small>Up to 3 JPEG, PNG or WebP files; 1.5 MB each.</small>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={busy}
                  onChange={(e) => {
                    void upload(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
              {photoError && (
                <p className="error" role="alert">
                  {photoError}
                </p>
              )}
              <div className="preview-photos">
                {lead.photos.map((p, i) => (
                  <div key={i}>
                    <img src={p} alt={"Uploaded photo " + (i + 1)} />
                    <button
                      type="button"
                      aria-label={"Remove photo " + (i + 1)}
                      onClick={() =>
                        field(
                          "photos",
                          lead.photos.filter((_, n) => n !== i),
                        )
                      }
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
              {errors.length > 0 && (
                <div role="alert" className="error-list">
                  {errors.map((e) => (
                    <p key={e}>{e}</p>
                  ))}
                </div>
              )}
              <button
                className="button orange button-large"
                disabled={busy}
                type="submit"
              >
                {scheduling
                  ? "Save demo appointment request"
                  : "Save demo estimate request"}{" "}
                <ArrowRight size={19} />
              </button>
            </form>
          )}
        </div>
        <aside className="estimate-aside">
          <div className="panel">
            <h3>Prefer to talk?</h3>
            <a href={contact.phoneHref}>
              <Phone size={17} /> {contact.phone}
            </a>
            <a href={"mailto:" + contact.email}>
              <Mail size={17} /> {contact.email}
            </a>
            <p className="muted">
              Serving {areas.join(", ")} and nearby communities.
            </p>
          </div>
          <div className="panel">
            <h3>What happens next?</h3>
            <ol>
              <li>Share your project details.</li>
              <li>Discuss the scope and estimate.</li>
              <li>Confirm timing and next steps.</li>
            </ol>
            <p className="muted">
              Appointments are requests, not confirmed bookings.
            </p>
          </div>
        </aside>
      </section>
    </>
  );
}
