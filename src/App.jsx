import React, { startTransition, useDeferredValue, useEffect, useState } from "react";

const seedForums = [
  {
    id: 1,
    title: "Relay UGA",
    category: "Startup",
    stage: "Beta",
    summary:
      "A same-day courier network for local Athens shops and UGA game day traffic.",
    stack: ["React", "Supabase", "Stripe"],
    roles: ["Backend engineer", "Mobile engineer"],
    team: "Relay Squad",
    commits: 214,
    applicants: 6,
    openSeats: 2,
    owner: "Maya Patel",
    updated: "6 minutes ago",
    pulse: [8, 10, 13, 17, 21],
    urgent: true,
  },
  {
    id: 2,
    title: "ArchMap Labs",
    category: "Research",
    stage: "Prototype",
    summary:
      "A mapping workflow for accessibility research across campus and downtown Athens.",
    stack: ["Python", "OpenCV", "React"],
    roles: ["ML engineer", "GIS researcher"],
    team: "ArchMap",
    commits: 176,
    applicants: 4,
    openSeats: 2,
    owner: "Jordan Ngugi",
    updated: "18 minutes ago",
    pulse: [4, 8, 9, 11, 16],
    urgent: false,
  },
  {
    id: 3,
    title: "Study Hall Sync",
    category: "Campus Tool",
    stage: "Growth",
    summary:
      "A coordination board for student teams to turn overlapping schedules into work sessions.",
    stack: ["React", "Firebase", "Figma"],
    roles: ["Product designer", "Full-stack engineer"],
    team: "Sync House",
    commits: 248,
    applicants: 9,
    openSeats: 2,
    owner: "Cam Brooks",
    updated: "2 minutes ago",
    pulse: [9, 12, 14, 19, 25],
    urgent: true,
  },
  {
    id: 4,
    title: "Dawg Dining API",
    category: "Campus Tool",
    stage: "Prototype",
    summary:
      "An unofficial API for dining hall traffic, menu changes, and nutrition alerts.",
    stack: ["Node", "Postgres", "Docker"],
    roles: ["Data engineer", "Docs writer"],
    team: "Dining Devs",
    commits: 143,
    applicants: 3,
    openSeats: 2,
    owner: "Ari Townsend",
    updated: "35 minutes ago",
    pulse: [3, 7, 8, 9, 13],
    urgent: false,
  },
  {
    id: 5,
    title: "TorchPitch",
    category: "Startup",
    stage: "Idea",
    summary:
      "A founder practice room that scores pitch clarity and investor Q and A readiness.",
    stack: ["Vite", "FastAPI", "Whisper"],
    roles: ["AI engineer", "Frontend engineer", "Brand designer"],
    team: "Torch Team",
    commits: 89,
    applicants: 7,
    openSeats: 3,
    owner: "Leah Kim",
    updated: "1 hour ago",
    pulse: [2, 4, 7, 9, 11],
    urgent: true,
  },
];

const seedRequests = [
  {
    id: 1,
    forumId: 3,
    name: "Priya S.",
    role: "Product designer",
    hours: 5,
    note: "Can improve onboarding and tighten the mobile session flow this week.",
  },
  {
    id: 2,
    forumId: 1,
    name: "Noah D.",
    role: "Backend engineer",
    hours: 8,
    note: "Happy to own API routes and payout logic if the team needs it.",
  },
  {
    id: 3,
    forumId: 2,
    name: "Emilia R.",
    role: "ML engineer",
    hours: 6,
    note: "I already have a CV workflow from class that could port over quickly.",
  },
];

const filters = ["All", "Startup", "Campus Tool", "Research", "Urgent"];

function App() {
  const [forums, setForums] = useState(seedForums);
  const [requests, setRequests] = useState(seedRequests);
  const [activeFilter, setActiveFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [publishOpen, setPublishOpen] = useState(false);
  const [joinTargetId, setJoinTargetId] = useState(null);
  const [toast, setToast] = useState("");

  const deferredQuery = useDeferredValue(query);
  const joinTarget = forums.find((forum) => forum.id === joinTargetId) ?? null;

  useEffect(() => {
    document.body.classList.toggle("modal-open", publishOpen || Boolean(joinTargetId));

    return () => {
      document.body.classList.remove("modal-open");
    };
  }, [publishOpen, joinTargetId]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visibleForums = forums.filter((forum) => {
    const matchesFilter =
      activeFilter === "All"
        ? true
        : activeFilter === "Urgent"
          ? forum.urgent
          : forum.category === activeFilter;

    const haystack = [
      forum.title,
      forum.summary,
      forum.team,
      forum.owner,
      ...forum.stack,
      ...forum.roles,
    ]
      .join(" ")
      .toLowerCase();

    const matchesQuery = haystack.includes(deferredQuery.trim().toLowerCase());
    return matchesFilter && matchesQuery;
  });

  const leaderboard = [...forums].sort((a, b) => b.commits - a.commits);
  const maxCommits = leaderboard[0]?.commits ?? 1;

  const roleDemand = forums
    .flatMap((forum) => forum.roles)
    .reduce((accumulator, role) => {
      accumulator[role] = (accumulator[role] ?? 0) + 1;
      return accumulator;
    }, {});

  const topRoles = Object.entries(roleDemand)
    .map(([role, count]) => ({ role, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const metrics = {
    teams: forums.length,
    openSeats: forums.reduce((sum, forum) => sum + forum.openSeats, 0),
    commits: forums.reduce((sum, forum) => sum + forum.commits, 0),
  };

  const jumpTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePublish = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const roles = String(formData.get("roles"))
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const nextForum = {
      id: Date.now(),
      title: String(formData.get("title")).trim(),
      category: String(formData.get("category")).trim(),
      stage: String(formData.get("stage")).trim(),
      summary: String(formData.get("summary")).trim(),
      stack: String(formData.get("stack"))
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      roles,
      team: String(formData.get("team")).trim(),
      commits: Number(formData.get("commits")),
      applicants: 0,
      openSeats: roles.length,
      owner: "You",
      updated: "just now",
      pulse: [2, 5, 7, 9, 12],
      urgent: String(formData.get("stage")).trim() === "Idea" || roles.length >= 3,
    };

    setForums((current) => [nextForum, ...current]);
    startTransition(() => setActiveFilter("All"));
    setPublishOpen(false);
    setToast(`Published ${nextForum.title}.`);
    event.currentTarget.reset();
  };

  const handleJoin = (event) => {
    event.preventDefault();
    if (!joinTarget) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const nextRequest = {
      id: Date.now(),
      forumId: joinTarget.id,
      name: String(formData.get("name")).trim(),
      role: String(formData.get("role")).trim(),
      hours: Number(formData.get("hours")),
      note: String(formData.get("note")).trim(),
    };

    setRequests((current) => [nextRequest, ...current]);
    setForums((current) =>
      current.map((forum) =>
        forum.id === joinTarget.id
          ? {
              ...forum,
              applicants: forum.applicants + 1,
              openSeats: Math.max(0, forum.openSeats - 1),
              updated: "just now",
            }
          : forum
      )
    );
    setJoinTargetId(null);
    setToast(`Request sent to ${joinTarget.team}.`);
    event.currentTarget.reset();
  };

  const handleSyncCommits = () => {
    setForums((current) =>
      current.map((forum, index) => {
        const bonus = 4 + index * 3 + Math.floor(Math.random() * 5);
        const nextPulse = [...forum.pulse.slice(1), forum.pulse[forum.pulse.length - 1] + bonus];

        return {
          ...forum,
          commits: forum.commits + bonus,
          pulse: nextPulse,
          updated: "just now",
        };
      })
    );
    setToast("Commit ladder refreshed.");
  };

  return (
    <>
      <div className="site-shell">
        <header className="site-header">
          <div className="header-inner">
            <button className="brand-mark" type="button" onClick={() => jumpTo("overview")}>
              <span className="brand-icon">K</span>
              <span>
                <strong>KTP Forge</strong>
                <small>University of Georgia</small>
              </span>
            </button>

            <label className="search-shell">
              <span className="search-label">Search threads</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by project, stack, role, or founder"
              />
            </label>

            <div className="header-actions">
              <button className="secondary-button" type="button" onClick={handleSyncCommits}>
                Sync commits
              </button>
              <button className="primary-button" type="button" onClick={() => setPublishOpen(true)}>
                New thread
              </button>
            </div>
          </div>
        </header>

        <div className="workspace">
          <aside className="left-rail">
            <section className="rail-panel sticky-panel">
              <p className="rail-label">Workspace</p>
              <nav className="rail-nav">
                <button type="button" onClick={() => jumpTo("overview")}>
                  Overview
                </button>
                <button type="button" onClick={() => jumpTo("feed")}>
                  Project feed
                </button>
                <button type="button" onClick={() => jumpTo("requests")}>
                  Join requests
                </button>
                <button type="button" onClick={() => jumpTo("ladder")}>
                  Commit ladder
                </button>
              </nav>
            </section>

            <section className="rail-panel">
              <p className="rail-label">Role demand</p>
              <div className="role-list">
                {topRoles.map((role) => (
                  <div key={role.role} className="role-row">
                    <span>{role.role}</span>
                    <strong>{role.count}</strong>
                  </div>
                ))}
              </div>
            </section>
          </aside>

          <main className="main-column">
            <section className="summary-panel" id="overview">
              <div className="summary-copy">
                <p className="section-kicker">Spring build board</p>
                <h1>Project forums, teammate requests, and commit momentum in one place.</h1>
                <p>
                  Built for KTP members to publish what they are shipping and for UGA
                  students to find active teams before the sprint moves on without them.
                </p>
              </div>

              <div className="metric-strip">
                <div>
                  <span>Active teams</span>
                  <strong>{metrics.teams}</strong>
                </div>
                <div>
                  <span>Open seats</span>
                  <strong>{metrics.openSeats}</strong>
                </div>
                <div>
                  <span>Total commits</span>
                  <strong>{metrics.commits}</strong>
                </div>
              </div>
            </section>

            <section className="feed-panel" id="feed">
              <div className="feed-header">
                <div>
                  <p className="section-kicker">Project feed</p>
                  <h2>{visibleForums.length} open threads</h2>
                </div>
                <p className="feed-note">GitHub-style thread rows with recruiting context and commit pace.</p>
              </div>

              <div className="filter-row">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    className={filter === activeFilter ? "filter-chip active" : "filter-chip"}
                    type="button"
                    onClick={() => startTransition(() => setActiveFilter(filter))}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="thread-list">
                {visibleForums.map((forum) => (
                  <article key={forum.id} className="thread-row">
                    <div className="thread-main">
                      <div className="thread-title-row">
                        <div>
                          <h3>{forum.title}</h3>
                          <p>{forum.summary}</p>
                        </div>
                        <span className="stage-pill">{forum.stage}</span>
                      </div>

                      <div className="thread-meta">
                        <span>{forum.category}</span>
                        <span>{forum.owner}</span>
                        <span>{forum.team}</span>
                        <span>{forum.updated}</span>
                      </div>

                      <div className="chip-row">
                        {forum.stack.map((item) => (
                          <span key={item} className="stack-chip">
                            {item}
                          </span>
                        ))}
                      </div>

                      <div className="chip-row role-chip-row">
                        {forum.roles.map((role) => (
                          <span key={role} className="role-chip">
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="thread-side">
                      <div className="thread-side-block">
                        <span>Commits</span>
                        <strong>{forum.commits}</strong>
                      </div>
                      <div className="thread-side-block">
                        <span>Open seats</span>
                        <strong>{forum.openSeats}</strong>
                      </div>
                      <div className="thread-side-block">
                        <span>Applicants</span>
                        <strong>{forum.applicants}</strong>
                      </div>
                      <button className="primary-button full-width" type="button" onClick={() => setJoinTargetId(forum.id)}>
                        Request to join
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </main>

          <aside className="right-rail">
            <section className="rail-panel sticky-panel" id="ladder">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">Commit ladder</p>
                  <h2>Team momentum</h2>
                </div>
                <span className="panel-caption">Demo data, ready for repo sync</span>
              </div>

              <div className="ladder-list">
                {leaderboard.map((forum, index) => (
                  <div key={forum.id} className="ladder-row">
                    <div className="ladder-rank">#{index + 1}</div>
                    <div className="ladder-main">
                      <strong>{forum.team}</strong>
                      <span>
                        {forum.title} · {forum.stage}
                      </span>
                      <div className="ladder-track">
                        <div
                          className="ladder-fill"
                          style={{ width: `${(forum.commits / maxCommits) * 100}%` }}
                        />
                      </div>
                      <div className="pulse-bars" aria-hidden="true">
                        {forum.pulse.map((value, pulseIndex) => (
                          <span
                            key={`${forum.id}-${pulseIndex}`}
                            style={{ height: `${Math.max(12, value * 2)}px` }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="ladder-score">{forum.commits}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rail-panel" id="requests">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">Join requests</p>
                  <h2>Newest asks</h2>
                </div>
                <span className="panel-caption">{requests.length} total</span>
              </div>

              <div className="request-list">
                {requests.slice(0, 5).map((request) => {
                  const forum = forums.find((item) => item.id === request.forumId);

                  return (
                    <article key={request.id} className="request-row">
                      <div className="request-top">
                        <strong>{request.name}</strong>
                        <span>{request.hours} hrs/wk</span>
                      </div>
                      <p>{request.role}</p>
                      <small>{forum?.title ?? "Project thread"}</small>
                      <p className="request-note">{request.note}</p>
                    </article>
                  );
                })}
              </div>
            </section>
          </aside>
        </div>
      </div>

      {publishOpen ? (
        <Modal title="Publish a new thread" subtitle="Post a startup or project forum" onClose={() => setPublishOpen(false)}>
          <form className="modal-form" onSubmit={handlePublish}>
            <label>
              Project title
              <input name="title" type="text" placeholder="North Campus Club CRM" required />
            </label>
            <div className="form-grid">
              <label>
                Category
                <select name="category" defaultValue="Startup">
                  <option>Startup</option>
                  <option>Campus Tool</option>
                  <option>Research</option>
                </select>
              </label>
              <label>
                Stage
                <select name="stage" defaultValue="Prototype">
                  <option>Idea</option>
                  <option>Prototype</option>
                  <option>Beta</option>
                  <option>Growth</option>
                </select>
              </label>
            </div>
            <label>
              Summary
              <textarea
                name="summary"
                rows="3"
                placeholder="What are you building and why should someone join right now?"
                required
              />
            </label>
            <label>
              Tech stack
              <input name="stack" type="text" placeholder="React, Firebase, Tailwind" required />
            </label>
            <label>
              Roles needed
              <input
                name="roles"
                type="text"
                placeholder="Frontend engineer, Product designer"
                required
              />
            </label>
            <div className="form-grid">
              <label>
                Team name
                <input name="team" type="text" placeholder="MLC Builders" required />
              </label>
              <label>
                Commit count
                <input name="commits" type="number" min="0" defaultValue="12" required />
              </label>
            </div>
            <div className="modal-actions">
              <button className="secondary-button dark" type="button" onClick={() => setPublishOpen(false)}>
                Cancel
              </button>
              <button className="primary-button" type="submit">
                Publish thread
              </button>
            </div>
          </form>
        </Modal>
      ) : null}

      {joinTarget ? (
        <Modal
          title={`Join ${joinTarget.team}`}
          subtitle={`Request access to ${joinTarget.title}`}
          onClose={() => setJoinTargetId(null)}
        >
          <form className="modal-form" onSubmit={handleJoin}>
            <label>
              Name
              <input name="name" type="text" placeholder="Your name" required />
            </label>
            <div className="form-grid">
              <label>
                Role
                <input name="role" type="text" placeholder="Backend engineer" required />
              </label>
              <label>
                Weekly hours
                <input name="hours" type="number" min="1" max="40" defaultValue="6" required />
              </label>
            </div>
            <label>
              Why you want in
              <textarea
                name="note"
                rows="4"
                placeholder="Share what you can ship for this team in the next sprint."
                required
              />
            </label>
            <div className="modal-actions">
              <button className="secondary-button dark" type="button" onClick={() => setJoinTargetId(null)}>
                Cancel
              </button>
              <button className="primary-button" type="submit">
                Send request
              </button>
            </div>
          </form>
        </Modal>
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </>
  );
}

function Modal({ title, subtitle, children, onClose }) {
  return (
    <div className="modal-shell" role="presentation">
      <button className="modal-backdrop" type="button" aria-label="Close modal" onClick={onClose} />
      <section className="modal-card" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <p className="section-kicker">{subtitle}</p>
            <h2>{title}</h2>
          </div>
        </div>
        {children}
      </section>
    </div>
  );
}

export default App;
