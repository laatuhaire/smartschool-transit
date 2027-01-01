import { useEffect, useState } from "react";
import { apiRequest } from "./services/api";

const cards = [
  ["🚌", "Fleet and drivers", "Keep vehicle, driver and seating information organised."],
  ["🧒", "Students and guardians", "Connect student records with the guardians authorised to access them."],
  ["📍", "Pickup planning", "Organise pickup points, student groups and routes for school review."],
  ["🛡️", "Trip oversight", "Support safety declarations, trip progress and incident records."],
];
const stages = [
  ["01", "Prepare", "School staff maintain student, guardian, driver and vehicle information."],
  ["02", "Plan", "The transport team organises pickup points, groups, vehicles and routes."],
  ["03", "Travel", "Drivers review assigned trips, complete safety steps and record trip activity."],
  ["04", "Stay informed", "Staff oversee operations while guardians access permitted information about their linked child."],
];

function LoginDialog({ onClose, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const handler = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try { await onLogin(email, password); }
    catch (requestError) { setError(requestError.message || "Unable to sign in. Check your details and try again."); }
    finally { setBusy(false); }
  }
  return <div className="sst-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="sst-login-modal" role="dialog" aria-modal="true" aria-labelledby="sst-login-title">
      <button className="sst-modal-close" type="button" onClick={onClose} aria-label="Close sign in">×</button>
      <div className="sst-brand-mark">ST</div><p className="sst-eyebrow">YOUR SCHOOL TRANSPORT WORKSPACE</p>
      <h2 id="sst-login-title">Welcome back</h2><p className="sst-muted">Sign in with the account provided by your school.</p>
      <form className="sst-login-form" onSubmit={submit}>
        <label htmlFor="sst-email">Email address</label><input id="sst-email" type="email" autoComplete="username" placeholder="name@school.ug" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        <label htmlFor="sst-password">Password</label><input id="sst-password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <div className="sst-login-error" role="alert">{error}</div>}
        <button className="sst-button sst-button-primary sst-login-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button>
      </form>
      <p className="sst-login-note">Accounts are provided by the school. For access or sign-in help, contact your school transport administrator.</p>
    </section>
  </div>;
}


function RegisterDialog({ onClose, onRegister, onRegisterSchool }) {
  const [role, setRole] = useState("Parent/Guardian");
  const [newSchool, setNewSchool] = useState(false);
  const [schools, setSchools] = useState([]);
  const [form, setForm] = useState({
    full_name: "", email: "", password: "", school_id: "",
    child_full_name: "", child_class_name: "", guardian_phone: "", relationship: "Parent",
    licence_number: "", licence_expiry: "", school_name: "", school_latitude: "", school_longitude: "", operating_radius_km: "10"
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/auth/schools").then(result => {
      if (active) setSchools(Array.isArray(result.schools) ? result.schools : []);
    }).catch(() => { if (active) setSchools([]); });
    const handler = event => event.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => { active = false; window.removeEventListener("keydown", handler); };
  }, [onClose]);

  function change(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    const payload = { ...form, role };
    if (role !== "Driver") { delete payload.licence_number; delete payload.licence_expiry; }
    if (role !== "Parent/Guardian") {
      delete payload.child_full_name;
      delete payload.child_class_name;
      delete payload.guardian_phone;
      delete payload.relationship;
    }
    try {
      const result = newSchool
        ? await onRegisterSchool({
            school: { name: form.school_name, latitude: Number(form.school_latitude), longitude: Number(form.school_longitude), operating_radius_km: Number(form.operating_radius_km) },
            administrator: { full_name: form.full_name, email: form.email, password: form.password }
          })
        : await onRegister(payload);
      setSuccess(result.message || "Your registration has been submitted for school approval.");
      setForm(current => ({ ...current, password: "" }));
    } catch (requestError) {
      setError(requestError.message || "Registration could not be completed.");
    } finally { setBusy(false); }
  }

  return <div className="sst-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className="sst-login-modal sst-register-modal" role="dialog" aria-modal="true" aria-labelledby="sst-register-title">
      <button className="sst-modal-close" type="button" onClick={onClose} aria-label="Close registration">×</button>
      <div className="sst-brand-mark">ST</div><p className="sst-eyebrow">JOIN SMARTSCHOOL TRANSIT</p>
      <h2 id="sst-register-title">Create an account</h2>
      <p className="sst-muted">Join an existing school or register a new school and its System Administrator account.</p>
      <div className="sst-registration-choice"><button type="button" className={!newSchool ? "active" : ""} onClick={() => { setNewSchool(false); setError(""); }}>Join an existing school</button><button type="button" className={newSchool ? "active" : ""} onClick={() => { setNewSchool(true); setError(""); }}>Register a new school</button></div>
      {success ? <div className="sst-register-success" role="status"><strong>Registration submitted</strong><p>{success}</p><button type="button" className="sst-button sst-button-primary" onClick={onClose}>Return to home</button></div> : <form className="sst-login-form" onSubmit={submit}>
        {!newSchool && <><label htmlFor="sst-register-role">I am registering as</label>
        <select id="sst-register-role" value={role} onChange={event => { setRole(event.target.value); setError(""); }}>
          <option value="Transport Administrator">Transport Administrator</option>
          <option value="Driver">Driver</option>
          <option value="Parent/Guardian">Parent / Guardian</option>
          <option value="System Administrator" disabled>System Administrator — secure platform provisioning only</option>
        </select>
        </>}
        <label htmlFor="sst-register-name">{newSchool ? "System Administrator full name" : "Full name"}</label><input id="sst-register-name" name="full_name" value={form.full_name} onChange={change} autoComplete="name" required />
        <label htmlFor="sst-register-email">Email address</label><input id="sst-register-email" type="email" name="email" value={form.email} onChange={change} autoComplete="email" required />
        <label htmlFor="sst-register-password">Password (at least 10 characters)</label><input id="sst-register-password" type="password" name="password" value={form.password} onChange={change} minLength="10" autoComplete="new-password" required />
        {!newSchool && <><label htmlFor="sst-register-school">School</label>
        <select id="sst-register-school" name="school_id" value={form.school_id} onChange={change} required>
          <option value="">Select your school</option>
          {schools.map(school => <option key={school.id} value={school.id}>{school.name}</option>)}
        </select>
        {schools.length === 0 && <p className="sst-register-hint">No schools are available yet. Contact the platform administrator.</p>}
        </>}
        {newSchool && <>
          <label htmlFor="sst-new-school-name">School name</label><input id="sst-new-school-name" name="school_name" value={form.school_name} onChange={change} required />
          <label htmlFor="sst-school-latitude">School latitude</label><input id="sst-school-latitude" name="school_latitude" type="number" step="any" min="-90" max="90" value={form.school_latitude} onChange={change} required />
          <label htmlFor="sst-school-longitude">School longitude</label><input id="sst-school-longitude" name="school_longitude" type="number" step="any" min="-180" max="180" value={form.school_longitude} onChange={change} required />
          <label htmlFor="sst-school-radius">Operating radius (km)</label><input id="sst-school-radius" name="operating_radius_km" type="number" step="any" min="0.1" value={form.operating_radius_km} onChange={change} required />
        </>}
        {!newSchool && role === "Driver" && <>
          <label htmlFor="sst-licence-number">Driving licence number</label><input id="sst-licence-number" name="licence_number" value={form.licence_number} onChange={change} required />
          <label htmlFor="sst-licence-expiry">Driving licence expiry</label><input id="sst-licence-expiry" type="date" name="licence_expiry" value={form.licence_expiry} onChange={change} required />
        </>}
        {!newSchool && role === "Parent/Guardian" && <>
          <p className="sst-register-hint">Tell us which child attends this school. You do not need a guardian record number.</p>
          <label htmlFor="sst-child-name">Child's full name</label><input id="sst-child-name" name="child_full_name" value={form.child_full_name} onChange={change} required />
          <label htmlFor="sst-child-class">Child's class</label><input id="sst-child-class" name="child_class_name" value={form.child_class_name} onChange={change} placeholder="e.g. Primary 5" required />
          <label htmlFor="sst-guardian-phone">Your phone number</label><input id="sst-guardian-phone" type="tel" name="guardian_phone" value={form.guardian_phone} onChange={change} autoComplete="tel" required />
          <label htmlFor="sst-guardian-relationship">Your relationship to the child</label>
          <select id="sst-guardian-relationship" name="relationship" value={form.relationship} onChange={change} required>
            <option value="Parent">Parent</option>
            <option value="Mother">Mother</option>
            <option value="Father">Father</option>
            <option value="Guardian">Guardian</option>
            <option value="Other">Other</option>
          </select>
        </>}
        <p className="sst-register-hint">{newSchool ? "Your new school and its first System Administrator account will be created together. You can sign in immediately after registration." : "Parent registrations are matched to a student and reviewed by the school. Public staff registrations also require school approval."}</p>
        {error && <div className="sst-login-error" role="alert">{error}</div>}
        <button className="sst-button sst-button-primary sst-login-submit" disabled={busy || (!newSchool && schools.length === 0)}>{busy ? "Submitting..." : newSchool ? "Register school and administrator" : "Create account"}</button>
      </form>}
    </section>
  </div>;
}

export default function PublicSite({ onLogin, onRegister, onRegisterSchool }) {
  const [page, setPage] = useState("home");
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const navigate = (value) => { setPage(value); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return <div className="sst-public-site">
    <div className="sst-top-strip"><div className="sst-public-container sst-top-strip-inner"><span>BETTER COORDINATION. MORE CONFIDENT SCHOOL JOURNEYS.</span><span>Made for primary schools in Uganda 🇺🇬</span></div></div>
    <header className="sst-public-header"><div className="sst-public-container sst-header-inner">
      <button className="sst-public-brand" onClick={() => navigate("home")} aria-label="SmartSchool Transit home"><span className="sst-brand-mark">ST</span><span><strong>SmartSchool</strong><small>TRANSIT</small></span></button>
      <nav className="sst-public-nav" aria-label="Main navigation"><button className={page === "home" ? "active" : ""} onClick={() => navigate("home")}>Home</button><button className={page === "about" ? "active" : ""} onClick={() => navigate("about")}>About</button><a href="#sst-help" onClick={() => setPage("home")}>Help & guides</a></nav>
      <div className="sst-header-actions"><button className="sst-button sst-button-outline" onClick={() => setRegisterOpen(true)}>Create account</button><button className="sst-button sst-button-primary sst-header-login" onClick={() => setLoginOpen(true)}>Log in <span>↗</span></button></div>
    </div></header>
    {page === "home" ? <main>
      <section className="sst-hero sst-photo-hero" aria-label="School transport in Uganda">
        <div className="sst-hero-photo-stack">
          <img className="sst-hero-photo sst-photo-one" src="https://commons.wikimedia.org/wiki/Special:FilePath/School_costa.jpg?width=1280" alt="A school bus used to transport learners in Uganda" />
          <img className="sst-hero-photo sst-photo-two" src="https://commons.wikimedia.org/wiki/Special:FilePath/School_van.jpg?width=1280" alt="A private school transport van in Uganda" />
          <img className="sst-hero-photo sst-photo-three" src="https://commons.wikimedia.org/wiki/Special:FilePath/Affordable_school_vans.jpg?width=960" alt="A school van helping children board for their journey" />
        </div>
        <div className="sst-hero-shade" />
        <div className="sst-public-container sst-photo-hero-content">
          <div className="sst-hero-copy">
            <span className="sst-kicker"><i /> SCHOOL TRANSPORT, CONNECTED</span>
            <h1>Better organised journeys. <em>More confident school days.</em></h1>
            <p>SmartSchool Transit helps primary schools coordinate students, drivers, vehicles, pickup points and daily journeys in one practical workspace.</p>
            <div className="sst-hero-actions"><button className="sst-button sst-button-orange" onClick={() => setLoginOpen(true)}>Access your workspace <span>→</span></button><button className="sst-button sst-button-photo-outline" onClick={() => navigate("about")}>Discover SmartSchool Transit</button></div>
            <div className="sst-hero-proof"><b>✓</b> Designed around morning pickup and evening drop-off</div>
          </div>
          <div className="sst-hero-photo-credit">Photographs: <a href="https://commons.wikimedia.org/wiki/File:School_costa.jpg" target="_blank" rel="noreferrer">Tumwinekenneth</a>, <a href="https://commons.wikimedia.org/wiki/File:School_van.jpg" target="_blank" rel="noreferrer">Douglaseru</a>, and <a href="https://commons.wikimedia.org/wiki/File:Affordable_school_vans.jpg" target="_blank" rel="noreferrer">Munawapo</a> (CC BY-SA 4.0).</div>
        </div>
        <div className="sst-photo-dots" aria-hidden="true"><span/><span/><span/></div>
      </section>
      <section className="sst-quick-links sst-public-container">
        <button onClick={() => navigate("about")}><span>🏫</span><strong>For schools</strong><small>Organise transport operations</small><b>Explore →</b></button>
        <button onClick={() => navigate("about")}><span>👨‍👩‍👧</span><strong>For families</strong><small>Access linked child information</small><b>Explore →</b></button>
        <button onClick={() => navigate("about")}><span>🧑‍✈️</span><strong>For drivers</strong><small>Follow assigned trip steps</small><b>Explore →</b></button>
        <button onClick={() => setRegisterOpen(true)}><span>＋</span><strong>Create account</strong><small>Register for the right role</small><b>Get started →</b></button>
      </section>
      <section className="sst-announcement"><div className="sst-public-container sst-announcement-inner"><div><span className="sst-announcement-tag">A SCHOOL-FIRST APPROACH</span><h2>One school. One coordinated view of transport.</h2><p>Support the people who plan journeys, drive vehicles and care for learners.</p></div><button className="sst-button sst-button-light" onClick={() => navigate("about")}>Discover how it works →</button></div></section>
      <section className="sst-feature-section sst-public-container"><div className="sst-section-heading"><div><span className="sst-kicker">BUILT AROUND THE JOURNEY</span><h2>Everything starts with coordination.</h2><p>Explore the building blocks of an organised school transport service.</p></div><div className="sst-carousel-controls"><button aria-label="Previous features" onClick={() => setSlide((slide + cards.length - 1) % cards.length)}>←</button><button aria-label="Next features" onClick={() => setSlide((slide + 1) % cards.length)}>→</button></div></div>
        <div className="sst-feature-grid">{[0,1,2,3].map((offset) => { const item = cards[(slide + offset) % cards.length]; return <article className="sst-feature-card" key={item[1]}><span className="sst-feature-icon">{item[0]}</span><h3>{item[1]}</h3><p>{item[2]}</p></article>; })}</div>
        <div className="sst-carousel-dots">{cards.map((item,index) => <button key={item[1]} className={slide === index ? "active" : ""} aria-label="Choose feature group" onClick={() => setSlide(index)}/>)}</div>
      </section>
      <section className="sst-how-section"><div className="sst-public-container"><div className="sst-section-heading centered"><div><span className="sst-kicker">HOW IT WORKS</span><h2>From school records to the journey home.</h2><p>A practical flow connecting school teams, drivers and families.</p></div></div>
        <div className="sst-steps-grid">{stages.map(([n,t,d]) => <article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div>
        <p className="sst-service-note">Designed around morning pickups and evening drop-offs. Daily attendance, absences, available seats and changing operational needs must be considered by the school team.</p>
      </div></section>
      <section className="sst-help-section" id="sst-help">
        <div className="sst-public-container">
          <div className="sst-section-heading centered">
            <div><span className="sst-kicker">HELP & GETTING STARTED</span><h2>Know how to join, get approved and use your workspace.</h2><p>These steps reflect the account and trip workflows currently available in SmartSchool Transit.</p></div>
          </div>
          <div className="sst-help-grid">
            <article>
              <span className="sst-help-number">01</span><h3>Create an account</h3>
              <p>Choose <strong>Create account</strong>, select your existing school, then register as a Transport Administrator, Driver or Parent / Guardian.</p>
              <ul>
                <li>Drivers provide their driving-licence number and expiry date.</li>
                <li>Parents / guardians provide the child's full name and class, their phone number and relationship to the child.</li>
                <li>Use the same email and password when you sign in later.</li>
              </ul>
            </article>
            <article>
              <span className="sst-help-number">02</span><h3>Wait for school approval</h3>
              <p>Public registrations are saved as <strong>Pending</strong>. You cannot sign in until the school's System Administrator approves the request.</p>
              <ul>
                <li>The System Administrator reviews requests in the <strong>Access Requests</strong> area.</li>
                <li>After approval, return to Log in and use the credentials you registered with.</li>
                <li>Driver account approval does not replace licence verification before a driver is assigned.</li>
              </ul>
            </article>
            <article>
              <span className="sst-help-number">03</span><h3>First school and System Administrator</h3>
              <p>The first school and its first System Administrator are created together through secure platform setup. This is a one-time provisioning step, not a public Create account option.</p>
              <ul>
                <li>System Administrator accounts cannot self-register from the public form.</li>
                <li>During initial System Administrator setup, enter the school's name, map coordinates (latitude and longitude) and operating radius. SmartSchool Transit saves these details as a new school record and links the first System Administrator to that school.</li>
                <li>This initial setup is available before the platform has its first System Administrator. Once it has been completed, the public Create account form lets people request access to an existing school; it does not create another school.</li>
                <li>For an additional school after initial setup, the platform administrator must arrange secure provisioning.</li>
              </ul>
            </article>
            <article>
              <span className="sst-help-number">04</span><h3>Find your way around</h3>
              <p>After signing in, use the workspace navigation to open the tools available to your role.</p>
              <ul>
                <li><strong>System Administrators:</strong> review access requests and manage school accounts and operations.</li>
                <li><strong>Transport Administrators:</strong> coordinate student records, vehicles, drivers, pickup points, routes and trips.</li>
                <li><strong>Drivers:</strong> open assigned trips, complete safety steps, start journeys and record pickups and drop-offs.</li>
                <li><strong>Parents / Guardians:</strong> view information for the child linked to their account.</li>
              </ul>
            </article>
          </div>
          <p className="sst-help-note">A parent / guardian request can only be matched when the child's name and class correspond to an active student record at the selected school. If the school or child cannot be found, contact the school before submitting another request.</p>
        </div>
      </section>
      <section className="sst-cta-section sst-public-container" id="sst-support"><div><span className="sst-kicker">HERE TO SUPPORT YOUR SCHOOL</span><h2>Make school transport easier to coordinate.</h2><p>Organised information and clear workflows for the people responsible for school journeys.</p></div><button className="sst-button sst-button-primary" onClick={() => setLoginOpen(true)}>Go to sign in →</button></section>
    </main> : <main className="sst-about-page">
      <section className="sst-about-hero"><div className="sst-public-container"><span className="sst-kicker">ABOUT SMARTSCHOOL TRANSIT</span><h1>Helping schools bring every part of the journey together.</h1><p>A school transport management system designed around the realities of primary-school journeys in Uganda.</p></div></section>
      <section className="sst-public-container sst-about-intro"><div><span className="sst-kicker">OUR PURPOSE</span><h2>Transport is more than a vehicle and a route.</h2></div><div><p>It is a daily responsibility shared by school leaders, transport teams, drivers and parents or guardians. SmartSchool Transit gives these authorised users a common digital place to organise information and support the work involved in student transport.</p><p>Its purpose is to improve coordination, visibility and record-keeping while keeping the school and responsible adults at the centre of decisions affecting learners.</p></div></section>
      <section className="sst-about-values"><div className="sst-public-container sst-about-value-grid"><article><span>01</span><h3>Who it serves</h3><p>Primary schools in Uganda, their transport administrators, drivers, school leaders and parents or guardians of enrolled learners.</p></article><article><span>02</span><h3>What it helps manage</h3><p>Student and guardian records, vehicles, driver assignments, pickup points, route plans, trip activity, incidents and relevant reports.</p></article><article><span>03</span><h3>How it works</h3><p>A browser-based frontend communicates with a backend API. Role-based access gives each account the functions and records it is authorised to use.</p></article></div></section>
      <section className="sst-public-container sst-about-detail"><div><span className="sst-kicker">DESIGNED FOR REAL SCHOOL ROUTINES</span><h2>Morning pickup. Evening drop-off. People working together.</h2><p>School teams can account for daily attendance and absences, check vehicle capacity, organise nearby pickup points and review route arrangements. Drivers work through assigned trip and safety steps. Guardians access information linked to their child.</p></div><div className="sst-about-checklist"><p><b>✓</b> School-managed student and guardian records</p><p><b>✓</b> Vehicle, driver and capacity information</p><p><b>✓</b> Pickup grouping and route planning</p><p><b>✓</b> Trip progress, safety declarations and incidents</p><p><b>✓</b> Actual device location sharing during an active trip, when permitted and connected</p></div></section>
      <section className="sst-about-guardrails"><div className="sst-public-container"><h2>Technology supports people. It does not replace them.</h2><p>Schools remain responsible for validating records, confirming operational decisions, supervising journeys and communicating with families. Location updates depend on device permissions and network availability. Route plans are tools for human review—not a substitute for local knowledge and judgement.</p></div></section>
      <section className="sst-cta-section sst-public-container"><div><span className="sst-kicker">READY TO ACCESS YOUR WORKSPACE?</span><h2>Welcome to SmartSchool Transit.</h2><p>Use the account provided by your school to continue.</p></div><button className="sst-button sst-button-primary" onClick={() => setLoginOpen(true)}>Log in securely →</button></section>
    </main>}
    <footer className="sst-public-footer"><div className="sst-public-container sst-footer-main"><div className="sst-footer-brand"><span className="sst-brand-mark">ST</span><div><strong>SmartSchool Transit</strong><p>Better coordination for school journeys.</p></div></div><div><strong>Explore</strong><button onClick={() => navigate("home")}>Home</button><button onClick={() => navigate("about")}>About</button></div><div><strong>Workspace</strong><button onClick={() => setLoginOpen(true)}>Sign in</button><button onClick={() => setRegisterOpen(true)}>Create account</button><span>For school stakeholders</span></div><div className="sst-footer-contact"><strong>CONTACT US</strong><a href="mailto:laatuhaire@gmail.com">laatuhaire@gmail.com</a><a href="tel:+256772257866">+256 772 257 866</a><address>Mbarara, Uganda</address></div></div><div className="sst-public-container sst-footer-bottom"><span>© {new Date().getFullYear()} SmartSchool Transit</span><span>Designed for primary schools in Uganda 🇺🇬</span></div></footer>
    {loginOpen && <LoginDialog onClose={() => setLoginOpen(false)} onLogin={onLogin}/>}
    {registerOpen && <RegisterDialog onClose={() => setRegisterOpen(false)} onRegister={onRegister} onRegisterSchool={onRegisterSchool} onLogin={onLogin}/>}
  </div>;
}
