import React, { useEffect, useMemo, useState } from 'react';
import { api, API_BASE_URL } from './api.js';

const CLOSED_STATUSES = new Set(['closed', 'full', 'cancelled', 'canceled', 'complete', 'completed', 'inactive']);

function savedUserId() {
  try {
    return window.localStorage.getItem('campus-connect-user-id') || '';
  } catch {
    return '';
  }
}

function displayStatus(event) {
  return String(event?.status || 'Open').replaceAll('_', ' ');
}

function isClosed(event) {
  return CLOSED_STATUSES.has(String(event?.status || '').toLowerCase());
}

function shortId(value = '') {
  return value.length > 18 ? `${value.slice(0, 8)}…${value.slice(-5)}` : value;
}

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const paths = {
    spark: <><path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    ticket: <><path d="M4 7a2 2 0 0 0 0 4v2a2 2 0 0 0 0 4h16a2 2 0 0 0 0-4v-2a2 2 0 0 0 0-4H4Z"/><path d="M13 7v2m0 3v2m0 3v1"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    back: <><path d="M19 12H5M11 18l-6-6 6-6"/></>,
    refresh: <><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    id: <><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.7-1.3 1.7-2 3-2s2.3.7 3 2m3-5h3m-3 3h3"/></>,
  };
  return <svg {...common}>{paths[name] || paths.spark}</svg>;
}

function EventCard({ event, index, registered, onOpen, onRegister }) {
  const closed = isClosed(event);
  return (
    <article className="event-card">
      <button className={`event-art art-${index % 4}`} onClick={() => onOpen(event)} aria-label={`View ${event.title || 'event'} details`}>
        <span className="art-orbit orbit-one" />
        <span className="art-orbit orbit-two" />
        <span className="art-kicker"><Icon name="spark" size={14} /> CAMPUS EVENT</span>
        <span className="art-monogram" aria-hidden="true">{String(event.title || 'E').trim().charAt(0).toUpperCase()}</span>
        <span className="art-open">{displayStatus(event)}</span>
      </button>
      <div className="event-card-content">
        <div className="event-card-heading">
          <div>
            <p className="eyebrow">EVENT</p>
            <h3>{event.title || 'Untitled event'}</h3>
          </div>
          <span className={`status-dot ${closed ? 'status-dot-closed' : ''}`} title={displayStatus(event)} />
        </div>
        <div className="event-meta">
          <span><Icon name="users" size={15} /> Capacity {event.capacity ?? 'Not set'}</span>
          <span><Icon name="id" size={15} /> {shortId(event.id)}</span>
        </div>
        <div className="event-actions">
          <button className="button button-soft" onClick={() => onOpen(event)}>Details <Icon name="chevron" size={15} /></button>
          <button className="button button-primary" onClick={() => onRegister(event)} disabled={closed || registered}>
            {registered ? <><Icon name="check" size={16} /> Registered</> : closed ? 'Closed' : 'Claim a spot'}
          </button>
        </div>
      </div>
    </article>
  );
}

function UserIdForm({ value, onChange, onSave, busy = false, compact = false }) {
  return (
    <form className={`user-form ${compact ? 'user-form-compact' : ''}`} onSubmit={onSave}>
      <label htmlFor={compact ? 'user-id-compact' : 'user-id'}>Your user ID</label>
      <div className="input-with-action">
        <Icon name="id" size={17} />
        <input
          id={compact ? 'user-id-compact' : 'user-id'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Paste your campus user ID"
          autoComplete="off"
          spellCheck="false"
          required
        />
        <button className="button button-primary" type="submit" disabled={busy || !value.trim()}>{busy ? 'Loading…' : 'Save ID'}</button>
      </div>
      <p className="helper-copy">No login. This ID is only used to create and look up registrations.</p>
    </form>
  );
}

function EmptyState({ icon = 'calendar', title, children, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={icon} size={24} /></div>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('discover');
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState('');
  const [apiAvailable, setApiAvailable] = useState(null);
  const [userId, setUserId] = useState(savedUserId);
  const [userIdDraft, setUserIdDraft] = useState(savedUserId);
  const [userIdSaving, setUserIdSaving] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(false);
  const [registrationsError, setRegistrationsError] = useState('');
  const [reportCounts, setReportCounts] = useState({});
  const [reportLoading, setReportLoading] = useState(false);
  const [reportProgress, setReportProgress] = useState(0);
  const [reportError, setReportError] = useState('');
  const [registrationNotice, setRegistrationNotice] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [attendees, setAttendees] = useState([]);
  const [attendeesRequested, setAttendeesRequested] = useState(false);
  const [attendeesLoading, setAttendeesLoading] = useState(false);
  const [attendeesError, setAttendeesError] = useState('');
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState('');

  const loadEvents = async () => {
    setEventsLoading(true);
    setEventsError('');
    try {
      const result = await api.listEvents();
      if (!Array.isArray(result)) throw new Error('The events endpoint returned an unexpected response.');
      setEvents(result);
      setReportCounts({});
      setApiAvailable(true);
    } catch (error) {
      setEventsError(error.message);
      setApiAvailable(false);
    } finally {
      setEventsLoading(false);
    }
  };

  const loadRegistrations = async (id = userId) => {
    if (!id.trim()) {
      setRegistrations([]);
      setRegistrationsError('');
      return;
    }
    setRegistrationsLoading(true);
    setRegistrationsError('');
    try {
      const result = await api.listUserRegistrations(id.trim());
      if (!Array.isArray(result)) throw new Error('The registrations endpoint returned an unexpected response.');
      setRegistrations(result);
    } catch (error) {
      setRegistrationsError(error.message);
    } finally {
      setRegistrationsLoading(false);
    }
  };

  useEffect(() => { loadEvents(); }, []);
  useEffect(() => {
    if (userId) loadRegistrations(userId);
  }, [userId]);

  const registeredEventIds = useMemo(() => new Set(registrations.map((item) => item.event_id)), [registrations]);
  const filteredEvents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return events.filter((event) => {
      const matchesFilter = filter === 'all' || (filter === 'open' ? !isClosed(event) : isClosed(event));
      const matchesSearch = !term || [event.title, event.id, event.organizer_id, event.status]
        .some((field) => String(field || '').toLowerCase().includes(term));
      return matchesFilter && matchesSearch;
    });
  }, [events, filter, search]);

  const saveUserId = async (event) => {
    event.preventDefault();
    const nextId = userIdDraft.trim();
    if (!nextId) return;
    setUserIdSaving(true);
    setRegistrationNotice(null);
    try {
      window.localStorage.setItem('campus-connect-user-id', nextId);
    } catch {
      // The ID remains usable for this session if browser storage is unavailable.
    }
    setUserId(nextId);
    await loadRegistrations(nextId);
    setUserIdSaving(false);
  };

  const openEvent = async (event) => {
    setSelectedEvent(event);
    setDetailLoading(true);
    setAttendees([]);
    setAttendeesRequested(false);
    setAttendeesError('');
    setRegisterError('');
    try {
      const detail = await api.getEvent(event.id);
      setSelectedEvent(detail);
    } catch (error) {
      setRegisterError(error.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const loadAttendees = async () => {
    if (!selectedEvent?.id) return;
    setAttendeesLoading(true);
    setAttendeesRequested(true);
    setAttendeesError('');
    try {
      const result = await api.listEventRegistrations(selectedEvent.id);
      if (!Array.isArray(result)) throw new Error('The attendee endpoint returned an unexpected response.');
      setAttendees(result);
    } catch (error) {
      setAttendeesError(error.message);
    } finally {
      setAttendeesLoading(false);
    }
  };

  const loadReportCounts = async () => {
    setReportCounts({});
    setReportError('');
    setReportProgress(0);
    setReportLoading(true);
    const counts = {};
    try {
      for (const event of events) {
        const result = await api.listEventRegistrations(event.id);
        if (!Array.isArray(result)) throw new Error(`Unexpected attendee data for ${event.title || 'an event'}.`);
        counts[event.id] = result.length;
        setReportCounts({ ...counts });
        setReportProgress(Object.keys(counts).length);
      }
    } catch (error) {
      setReportError(error.message);
    } finally {
      setReportLoading(false);
    }
  };

  const createRegistration = async () => {
    if (!userId.trim() || !selectedEvent?.id) {
      setRegisterError('Save your campus user ID before claiming a spot.');
      return;
    }
    setRegistering(true);
    setRegisterError('');
    setRegistrationNotice(null);
    try {
      await api.createRegistration(userId.trim(), selectedEvent.id);
      setRegistrationNotice({ type: 'success', message: `You’re registered for ${selectedEvent.title || 'this event'}.` });
      await loadRegistrations(userId);
      setAttendees([]);
      setAttendeesRequested(false);
    } catch (error) {
      setRegisterError(error.message);
    } finally {
      setRegistering(false);
    }
  };

  const closeModal = () => {
    setSelectedEvent(null);
    setAttendees([]);
    setRegisterError('');
  };

  const navTo = (nextView) => {
    setView(nextView);
    setRegistrationNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const registeredEvent = (registration) => events.find((event) => event.id === registration.event_id);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" onClick={() => navTo('discover')} aria-label="Campus Connect home">
          <span className="brand-mark"><Icon name="spark" size={21} /></span>
          <span>campus<span className="brand-light">connect</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={view === 'discover' ? 'nav-link active' : 'nav-link'} onClick={() => navTo('discover')}>Discover</button>
          <button className={view === 'registrations' ? 'nav-link active' : 'nav-link'} onClick={() => navTo('registrations')}>My registrations <span className="nav-count">{registrations.length}</span></button>
          <button className={view === 'reports' ? 'nav-link active' : 'nav-link'} onClick={() => navTo('reports')}>Insights</button>
        </nav>
        <div className="topbar-right">
          <span className={`connection-indicator ${apiAvailable === false ? 'connection-offline' : ''}`}><span /> {apiAvailable === null ? 'Connecting…' : apiAvailable ? 'API connected' : 'API unavailable'}</span>
          <button className="user-id-pill" onClick={() => navTo('registrations')} title="Set your user ID">
            <Icon name="id" size={16} />
            <span>{userId ? shortId(userId) : 'Add your ID'}</span>
          </button>
        </div>
      </header>

      <main id="top" className="page-wrap">
        {view === 'discover' ? (
          <>
            <section className="hero-panel">
              <div className="hero-content">
                <span className="hero-tag"><span className="tag-dot" /> YOUR CAMPUS, IN MOTION</span>
                <h1>Make room for<br /><span>something memorable.</span></h1>
                <p>Find your people, learn something new, and show up for what’s happening on campus.</p>
                <button className="button button-hero" onClick={() => document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' })}>
                  Find your next thing <Icon name="arrow" size={17} />
                </button>
              </div>
              <div className="hero-graphic" aria-hidden="true">
                <div className="hero-sun" />
                <div className="hero-arch"><div className="hero-arch-inner" /></div>
                <div className="hero-confetti confetti-one">✳</div><div className="hero-confetti confetti-two">✦</div>
                <div className="hero-note"><Icon name="calendar" size={16} /> Something good is happening</div>
                <div className="hero-sticker">SHOW<br />UP <span>↗</span></div>
              </div>
              <div className="hero-footer"><span>BUILT FOR THE IN-BETWEEN MOMENTS</span><span>{events.length.toString().padStart(2, '0')} EVENTS ON THE BOARD <span className="footer-star">✳</span></span></div>
            </section>

            {registrationNotice && <div className="notice notice-success" role="status"><Icon name="check" /> {registrationNotice.message}<button onClick={() => setRegistrationNotice(null)} aria-label="Dismiss"><Icon name="close" size={16} /></button></div>}

            <section id="events" className="events-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">FIND YOUR NEXT THING</p>
                  <h2>Events around campus<span className="heading-period">.</span></h2>
                </div>
                <span className="result-count">{events.length} {events.length === 1 ? 'event' : 'events'} listed</span>
              </div>

              <div className="event-toolbar">
                <div className="filter-tabs" aria-label="Filter events">
                  {[['all', 'Everything'], ['open', 'Open'], ['closed', 'Closed']].map(([key, label]) => (
                    <button key={key} className={filter === key ? 'filter-tab selected' : 'filter-tab'} onClick={() => setFilter(key)}>{label}</button>
                  ))}
                </div>
                <label className="search-box">
                  <Icon name="search" size={18} />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events or organizers" aria-label="Search events or organizers" />
                  {search && <button onClick={() => setSearch('')} aria-label="Clear search" type="button"><Icon name="close" size={15} /></button>}
                </label>
              </div>

              {eventsError ? (
                <EmptyState icon="refresh" title="Events didn’t load" action={<button className="button button-primary" onClick={loadEvents}>Try again</button>}>{eventsError}</EmptyState>
              ) : eventsLoading ? (
                <div className="loading-grid" aria-label="Loading events"><span /><span /><span /></div>
              ) : filteredEvents.length === 0 ? (
                <EmptyState icon="search" title={events.length ? 'No matches this time' : 'The board is quiet'}>
                  {events.length ? 'Try a different search or switch the status filter.' : 'There are no events available yet. Check back soon.'}
                </EmptyState>
              ) : (
                <div className="events-grid">
                  {filteredEvents.map((event, index) => <EventCard key={event.id} event={event} index={index} registered={registeredEventIds.has(event.id)} onOpen={openEvent} onRegister={openEvent} />)}
                </div>
              )}
            </section>

            <section className="bottom-callout">
              <div className="callout-icon"><Icon name="ticket" size={21} /></div>
              <div><p className="eyebrow">YOUR CAMPUS ID</p><h2>One quick detail, then you’re in.</h2><p>Use the same user ID you already have on campus. No account or password needed here.</p></div>
              <button className="button button-light" onClick={() => navTo('registrations')}>{userId ? 'View my registrations' : 'Add my user ID'} <Icon name="arrow" size={16} /></button>
            </section>
          </>
        ) : view === 'registrations' ? (
          <section className="registrations-page">
            <button className="back-link" onClick={() => navTo('discover')}><Icon name="back" size={17} /> Back to discover</button>
            <div className="section-heading registration-heading">
              <div><p className="eyebrow">YOUR CAMPUS PLANS</p><h1>My registrations<span className="heading-period">.</span></h1></div>
              <span className="result-count">{registrations.length} {registrations.length === 1 ? 'spot' : 'spots'} saved</span>
            </div>
            <div className="registration-layout">
              <section className="registration-list-panel">
                <div className="panel-title"><div><p className="eyebrow">YOUR LIST</p><h2>Coming up</h2></div><button className="icon-button" onClick={() => loadRegistrations()} disabled={!userId || registrationsLoading} aria-label="Refresh registrations"><Icon name="refresh" /></button></div>
                {!userId ? (
                  <EmptyState icon="id" title="Start with your user ID">Enter the ID already linked to your campus profile to see your registrations.</EmptyState>
                ) : registrationsLoading ? (
                  <div className="inline-loading"><span className="spinner" /> Loading your registrations…</div>
                ) : registrationsError ? (
                  <div className="inline-error" role="alert">{registrationsError}<button className="text-button" onClick={() => loadRegistrations()}>Try again</button></div>
                ) : registrations.length === 0 ? (
                  <EmptyState icon="ticket" title="Nothing on your list yet">When you claim a spot, it will show up here.</EmptyState>
                ) : (
                  <div className="registration-list">{registrations.map((registration) => {
                    const event = registeredEvent(registration);
                    return <button className="registration-row" key={registration.id} onClick={() => openEvent(event || { id: registration.event_id, title: 'Campus event' })}>
                      <span className="registration-date-icon"><Icon name="calendar" size={20} /></span>
                      <span className="registration-row-main"><strong>{event?.title || 'Campus event'}</strong><small>{event ? `Capacity ${event.capacity ?? 'not set'} · ${displayStatus(event)}` : `Event ${shortId(registration.event_id || '')}`}</small></span>
                      <span className="registration-created">{registration.created_at ? new Date(registration.created_at).toLocaleDateString() : 'Saved'}<Icon name="chevron" size={16} /></span>
                    </button>;
                  })}</div>
                )}
              </section>
              <aside className="id-panel">
                <span className="id-panel-icon"><Icon name="id" size={22} /></span>
                <p className="eyebrow">NO LOGIN NEEDED</p>
                <h2>Keep your list close.</h2>
                <p>Your ID connects you to registrations already in the campus database. It stays in this browser so you don’t have to paste it each time.</p>
                <UserIdForm value={userIdDraft} onChange={setUserIdDraft} onSave={saveUserId} busy={userIdSaving} compact />
                {userId && <p className="saved-id">Current ID <code>{shortId(userId)}</code></p>}
              </aside>
            </div>
          </section>
        ) : (
          <section className="reports-page">
            <div className="reports-heading">
              <div><p className="eyebrow">A PUBLIC CAMPUS SNAPSHOT</p><h1>Events &amp; attendance<span className="heading-period">.</span></h1><p>Live counts from the event and attendee endpoints. Anyone can view this report.</p></div>
              <button className="button button-primary" onClick={loadReportCounts} disabled={reportLoading || eventsLoading || !events.length}><Icon name="refresh" size={16} /> {reportLoading ? `Loading ${reportProgress}/${events.length}` : 'Load attendance'}</button>
            </div>
            <div className="report-stats">
              <article className="report-stat"><span className="report-stat-icon"><Icon name="calendar" /></span><p>Events listed</p><strong>{eventsLoading ? '—' : events.length}</strong></article>
              <article className="report-stat"><span className="report-stat-icon stat-mint"><Icon name="users" /></span><p>Registrations</p><strong>{Object.keys(reportCounts).length === events.length && events.length ? Object.values(reportCounts).reduce((sum, count) => sum + count, 0) : '—'}</strong></article>
              <article className="report-stat"><span className="report-stat-icon stat-gold"><Icon name="ticket" /></span><p>Average capacity used</p><strong>{(() => { const eligible = events.filter((event) => Number(event.capacity) > 0 && reportCounts[event.id] !== undefined); if (!eligible.length || Object.keys(reportCounts).length !== events.length) return '—'; const totalCapacity = eligible.reduce((sum, event) => sum + Number(event.capacity), 0); const totalRegistered = eligible.reduce((sum, event) => sum + reportCounts[event.id], 0); return `${Math.round((totalRegistered / totalCapacity) * 100)}%`; })()}</strong></article>
            </div>
            <section className="report-table-panel">
              <div className="report-table-title"><div><p className="eyebrow">LIVE DATABASE VIEW</p><h2>Event utilization</h2></div><span className="report-table-route">GET /api/events + attendee lists</span></div>
              {reportError && <div className="inline-error" role="alert">{reportError}<button className="text-button" onClick={loadReportCounts}>Retry attendance load</button></div>}
              <div className="table-scroll"><table className="report-table"><thead><tr><th>Event</th><th>Organizer ID</th><th>Attendance / capacity</th><th>Utilization</th><th>Status</th></tr></thead><tbody>
                {eventsLoading ? <tr><td colSpan="5">Loading events…</td></tr> : events.length === 0 ? <tr><td colSpan="5">No events to report.</td></tr> : events.map((event) => {
                  const count = reportCounts[event.id];
                  const capacity = Number(event.capacity);
                  const fill = count !== undefined && capacity > 0 ? Math.min(100, Math.round((count / capacity) * 100)) : null;
                  return <tr key={event.id}>
                    <td><button className="report-event-link" onClick={() => openEvent(event)}>{event.title || 'Untitled event'}<small>{shortId(event.id)}</small></button></td>
                    <td><code>{shortId(event.organizer_id || '—')}</code></td>
                    <td>{count === undefined ? (reportLoading ? 'Loading…' : 'Not loaded') : `${count} / ${event.capacity ?? '—'}`}</td>
                    <td>{fill === null ? '—' : <span className="utilization-value"><span className="utilization-track"><span style={{ width: `${fill}%` }} /></span>{fill}%</span>}</td>
                    <td><span className={`table-status ${isClosed(event) ? 'table-status-closed' : ''}`}>{displayStatus(event)}</span></td>
                  </tr>;
                })}
              </tbody></table></div>
              {!Object.keys(reportCounts).length && events.length > 0 && !reportLoading && <div className="report-prompt"><Icon name="users" size={18} /><span>Load attendance to calculate registration totals from each event’s public attendee list.</span></div>}
            </section>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top" onClick={() => navTo('discover')}><span className="brand-mark"><Icon name="spark" size={18} /></span><span>campus<span className="brand-light">connect</span></span></a>
        <span>Small moments make a campus.</span>
        <a href={API_BASE_URL} target="_blank" rel="noreferrer">API status <Icon name="arrow" size={14} /></a>
      </footer>

      {selectedEvent && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
        <section className="event-modal" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">
          <button className="modal-close icon-button" onClick={closeModal} aria-label="Close event details"><Icon name="close" /></button>
          <div className={`modal-art art-${Math.abs(String(selectedEvent.id).length) % 4}`}><span className="art-kicker"><Icon name="spark" size={14} /> EVENT DETAILS</span><span className="modal-art-mark">✳</span></div>
          <div className="modal-content">
            {detailLoading ? <div className="inline-loading"><span className="spinner" /> Loading event details…</div> : <>
              <div className="modal-eyebrow"><span className={`status-dot ${isClosed(selectedEvent) ? 'status-dot-closed' : ''}`} /> {displayStatus(selectedEvent)}</div>
              <h2 id="event-modal-title">{selectedEvent.title || 'Untitled event'}</h2>
              <div className="detail-facts">
                <div><span>Capacity</span><strong>{selectedEvent.capacity ?? 'Not set'}</strong></div>
                <div><span>Event ID</span><strong>{shortId(selectedEvent.id)}</strong></div>
                <div><span>Organizer ID</span><strong>{shortId(selectedEvent.organizer_id || 'Not listed')}</strong></div>
              </div>
              <div className="modal-cta">
                {registeredEventIds.has(selectedEvent.id) ? <span className="registered-label"><Icon name="check" /> You’re registered</span> : <button className="button button-primary button-large" disabled={isClosed(selectedEvent) || registering} onClick={createRegistration}>{registering ? 'Saving your spot…' : 'Claim a spot'} <Icon name="arrow" size={17} /></button>}
                <button className="button button-soft" onClick={loadAttendees} disabled={attendeesLoading}>{attendeesLoading ? 'Loading…' : 'View attendee list'} <Icon name="users" size={16} /></button>
              </div>
              {!userId && <p className="modal-hint">Add your user ID on the My registrations page before claiming a spot.</p>}
              {registerError && <div className="inline-error" role="alert">{registerError}</div>}
              {attendeesError && <div className="inline-error" role="alert">{attendeesError}</div>}
              {attendeesRequested && <div className="attendee-section"><div className="attendee-heading"><h3>Attendee list</h3><span>{attendees.length} {attendees.length === 1 ? 'person' : 'people'}</span></div>{attendeesLoading ? <div className="inline-loading"><span className="spinner" /> Loading attendees…</div> : attendeesError ? null : attendees.length ? <ul className="attendee-list">{attendees.map((attendee) => <li key={attendee.id}><span className="attendee-avatar">{String(attendee.user_id || '?').charAt(0).toUpperCase()}</span><span>{shortId(attendee.user_id || 'Unknown user')}</span><time>{attendee.created_at ? new Date(attendee.created_at).toLocaleDateString() : ''}</time></li>)}</ul> : <p className="helper-copy">No registrations yet. Be the first to join.</p>}</div>}
            </>}
          </div>
        </section>
      </div>}
    </div>
  );
}
