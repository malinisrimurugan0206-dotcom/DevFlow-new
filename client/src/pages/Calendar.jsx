import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  CalendarDays,
  Clock,
  Trash2,
  X
} from "lucide-react";

import {
  getEvents,
  createEvent,
  deleteEvent as deleteEventAPI
} from "../services/eventServices";

import { useLanguage } from "../context/LanguageContext";

export default function Calendar() {
  const { language } = useLanguage();
  const isTamil = language === "Tamil";

  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [type, setType] = useState("Deadline");

  // Translate event type
  const translateType = (value) => {
    if (!isTamil) return value;

    const types = {
      Deadline: "கடைசி தேதி",
      Meeting: "கூட்டம்",
      Event: "நிகழ்வு"
    };

    return types[value] || value;
  };

  // Load events from MongoDB
  useEffect(() => {
    const loadEvents = async () => {
      try {
        setError("");

        const data = await getEvents();

        setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  // Add Event
  async function addEvent(e) {
    e.preventDefault();
    setError("");

    try {
      const newEvent = await createEvent({
        title,
        description,
        date,
        time,
        type
      });

      setEvents(prev => [...prev, newEvent]);

      setTitle("");
      setDescription("");
      setDate("");
      setTime("");
      setType("Deadline");
      setShowForm(false);

    } catch (err) {
      setError(err.message);
    }
  }

  // Delete Event
  async function deleteEvent(id) {
    const confirmDelete = window.confirm(
      isTamil
        ? "இந்த நிகழ்வை நிச்சயமாக நீக்க வேண்டுமா?"
        : "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    setError("");

    try {
      await deleteEventAPI(id);

      setEvents(prev =>
        prev.filter(event => event._id !== id)
      );

    } catch (err) {
      setError(err.message);
    }
  }

  const filteredEvents = events
    .filter(event =>
      (event.title || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) =>
      `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
    );

  const today = new Date().toLocaleDateString("en-CA");

  const upcomingCount = events.filter(
    event => event.date >= today
  ).length;

  const overdueCount = events.filter(
    event => event.date < today
  ).length;

  return (
    <div className="projects-page">

      {/* Header */}
      <div className="projects-header">
        <div>
          <h1>
            {isTamil ? "நாட்காட்டி மற்றும் காலக்கெடுக்கள்" : "Calendar & Deadlines"}
          </h1>

          <p>
            {isTamil
              ? "நிகழ்வுகளைத் திட்டமிட்டு முக்கியமான காலக்கெடுக்களைக் கண்காணிக்கவும்."
              : "Plan events and keep track of important deadlines."}
          </p>
        </div>

        <button
          className="create-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          {isTamil ? "நிகழ்வைச் சேர்க்கவும்" : "Add Event"}
        </button>
      </div>

      {/* Search */}
      <div className="project-search">
        <Search size={19} />

        <input
          placeholder={
            isTamil ? "நிகழ்வுகளைத் தேடுங்கள்..." : "Search events..."
          }
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Error */}
      {error && (
        <p style={{ color: "#ef4444", margin: "12px 0" }}>
          {error}
        </p>
      )}

      {/* Add Event Form */}
      {showForm && (
        <form className="new-project-form" onSubmit={addEvent}>

          <div className="form-heading">
            <h3>
              {isTamil ? "புதிய நிகழ்வை உருவாக்கவும்" : "Create New Event"}
            </h3>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>
          </div>

          <label>
            {isTamil ? "நிகழ்வின் பெயர்" : "Event Name"}
          </label>

          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder={
              isTamil ? "நிகழ்வின் பெயரை உள்ளிடவும்" : "Enter event name"
            }
            required
          />

          <label>
            {isTamil ? "விளக்கம்" : "Description"}
          </label>

          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder={
              isTamil ? "நிகழ்வு விளக்கத்தை உள்ளிடவும்" : "Enter event description"
            }
            rows={3}
          />

          <label>
            {isTamil ? "தேதி" : "Date"}
          </label>

          <input
            type="date"
            value={date}
            min={today}
            onChange={e => setDate(e.target.value)}
            required
          />

          <label>
            {isTamil ? "நேரம்" : "Time"}
          </label>

          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            required
          />

          <label>
            {isTamil ? "நிகழ்வு வகை" : "Event Type"}
          </label>

          <select
            value={type}
            onChange={e => setType(e.target.value)}
          >
            <option value="Deadline">
              {translateType("Deadline")}
            </option>

            <option value="Meeting">
              {translateType("Meeting")}
            </option>

            <option value="Event">
              {translateType("Event")}
            </option>
          </select>

          <button className="create-btn" type="submit">
            {isTamil ? "நிகழ்வைச் சேமிக்கவும்" : "Save Event"}
          </button>

        </form>
      )}

      {/* Summary */}
      <div className="project-summary">

        <div>
          <span>
            {isTamil ? "மொத்த நிகழ்வுகள்" : "Total Events"}
          </span>
          <h2>{events.length}</h2>
        </div>

        <div>
          <span>
            {isTamil ? "வரவிருப்பவை" : "Upcoming"}
          </span>
          <h2>{upcomingCount}</h2>
        </div>

        <div>
          <span>
            {isTamil ? "காலக்கெடு கடந்தவை" : "Overdue"}
          </span>
          <h2>{overdueCount}</h2>
        </div>

      </div>

      {/* Event Cards */}
      <div className="project-cards">

        {loading ? (
          <p>
            {isTamil ? "நிகழ்வுகள் ஏற்றப்படுகின்றன..." : "Loading events..."}
          </p>
        ) : (
          <>

            {filteredEvents.map(event => (

              <div className="project-card" key={event._id}>

                <div className="card-top">

                  <div className="folder-icon">
                    <CalendarDays color="#8b5cf6" />
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteEvent(event._id)}
                    title={isTamil ? "நிகழ்வை நீக்கவும்" : "Delete event"}
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer"
                    }}
                  >
                    <Trash2 size={18} color="#ef4444" />
                  </button>

                </div>

                <span className="category">
                  {translateType(event.type)}
                </span>

                <h3>{event.title}</h3>

                <p className="project-description">
                  {event.description ||
                    (isTamil
                      ? "விளக்கம் சேர்க்கப்படவில்லை"
                      : "No description added")}
                </p>

                <div className="card-footer">

                  <span>
                    <CalendarDays size={15} />
                    {event.date}
                  </span>

                  <span>
                    <Clock size={15} />
                    {event.time}
                  </span>

                </div>

                {event.date < today && (
                  <p className="event-overdue">
                    {isTamil ? "காலக்கெடு கடந்தது" : "Overdue"}
                  </p>
                )}

              </div>

            ))}

            {filteredEvents.length === 0 && (
              <p>
                {isTamil ? "நிகழ்வுகள் எதுவும் கிடைக்கவில்லை." : "No events found."}
              </p>
            )}

          </>
        )}

      </div>

    </div>
  );
}