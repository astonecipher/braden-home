import { Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, FileText, CheckCircle2 } from "lucide-react";
export default function Customer() {
  return (
    <main id="main" className="wrap section">
      <Link to="/" className="text-link">
        <ArrowLeft size={16} /> Back to website
      </Link>
      <h1>Customer portal preview</h1>
      <p className="form-notice">
        Fictional data only. This preview does not authenticate customers,
        access real records, approve estimates or take payments.
      </p>
      <h2>Welcome, Demo Customer</h2>
      <div className="admin-grid">
        <div className="panel">
          <CalendarDays size={28} />
          <h3>Upcoming appointment</h3>
          <p>Interior painting estimate</p>
          <p className="muted">Example appointment · Pending confirmation</p>
        </div>
        <div className="panel">
          <FileText size={28} />
          <h3>Example estimate</h3>
          <p>Interior painting · $1,200.00</p>
          <span className="pill">Awaiting review</span>
        </div>
        <div className="panel">
          <CheckCircle2 size={28} />
          <h3>Project status</h3>
          <p>Estimate requested</p>
          <p className="muted">
            After approval, project dates will appear here.
          </p>
        </div>
      </div>
      <Link className="button orange" to="/estimate">
        Request another estimate
      </Link>
    </main>
  );
}
