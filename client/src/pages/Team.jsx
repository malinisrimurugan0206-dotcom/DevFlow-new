import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Users,
  X,
  Trash2,
} from "lucide-react";

import {
  getMembers,
  addMember,
  deleteMember,
} from "../services/teamServices.js";

import { useLanguage } from "../context/LanguageContext";

export default function Team() {
  const { language } = useLanguage();
  const isTamil = language === "Tamil";

  const [members, setMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Developer");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Translate roles
  const translateRole = (value) => {
    if (!isTamil) return value;

    const roles = {
      Developer: "டெவலப்பர்",
      Designer: "டிசைனர்",
      "Project Manager": "திட்ட மேலாளர்",
      Tester: "சோதனையாளர்",
    };

    return roles[value] || value;
  };

  // Load members from MongoDB
  useEffect(() => {
    const loadMembers = async () => {
      try {
        setError("");
        const data = await getMembers();
        setMembers(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadMembers();
  }, []);

  // Add member
  async function handleAddMember(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) return;

    try {
      setError("");

      const newMember = await addMember({
        name: name.trim(),
        email: email.trim(),
        role,
      });

      setMembers((prev) => [newMember, ...prev]);

      setName("");
      setEmail("");
      setRole("Developer");
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  }

  // Delete member
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      isTamil
        ? "இந்த குழு உறுப்பினரை நிச்சயமாக நீக்க வேண்டுமா?"
        : "Are you sure you want to delete this member?"
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await deleteMember(id);

      setMembers((prev) =>
        prev.filter((member) => member._id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  // Search members
  const filtered = members.filter((member) =>
    (member.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="projects-page">

      {/* Header */}
      <div className="projects-header">
        <div>
          <h1>
            {isTamil ? "குழு உறுப்பினர்கள்" : "Team Members"}
          </h1>

          <p>
            {isTamil
              ? "உங்கள் பணியிடக் குழுவை நிர்வகிக்கவும்."
              : "Manage your workspace team."}
          </p>
        </div>

        <button
          className="create-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          {isTamil ? "உறுப்பினரைச் சேர்க்கவும்" : "Add Member"}
        </button>
      </div>

      {/* Search */}
      <div className="project-search">
        <Search size={19} />

        <input
          placeholder={
            isTamil
              ? "உறுப்பினர்களைத் தேடுங்கள்..."
              : "Search members..."
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Error */}
      {error && (
        <p style={{ color: "red", margin: "12px 0" }}>
          {error}
        </p>
      )}

      {/* Add Member Form */}
      {showForm && (
        <form
          className="new-project-form"
          onSubmit={handleAddMember}
        >
          <div className="form-heading">
            <h3>
              {isTamil
                ? "குழு உறுப்பினரைச் சேர்க்கவும்"
                : "Add Team Member"}
            </h3>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>
          </div>

          <label>
            {isTamil ? "உறுப்பினர் பெயர்" : "Member Name"}
          </label>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              isTamil
                ? "உறுப்பினர் பெயரை உள்ளிடவும்"
                : "Enter member name"
            }
            required
          />

          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={
              isTamil ? "மின்னஞ்சலை உள்ளிடவும்" : "Enter email"
            }
            required
          />

          <label>
            {isTamil ? "பணி பொறுப்பு" : "Role"}
          </label>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Developer">
              {translateRole("Developer")}
            </option>

            <option value="Designer">
              {translateRole("Designer")}
            </option>

            <option value="Project Manager">
              {translateRole("Project Manager")}
            </option>

            <option value="Tester">
              {translateRole("Tester")}
            </option>
          </select>

          <button className="create-btn" type="submit">
            {isTamil ? "உறுப்பினரைச் சேர்க்கவும்" : "Add Member"}
          </button>
        </form>
      )}

      {/* Summary */}
      <div className="project-summary">

        <div>
          <span>
            {isTamil ? "மொத்த உறுப்பினர்கள்" : "Total Members"}
          </span>
          <h2>{members.length}</h2>
        </div>

        <div>
          <span>
            {isTamil ? "டெவலப்பர்கள்" : "Developers"}
          </span>
          <h2>
            {members.filter((m) => m.role === "Developer").length}
          </h2>
        </div>

        <div>
          <span>
            {isTamil ? "டிசைனர்கள்" : "Designers"}
          </span>
          <h2>
            {members.filter((m) => m.role === "Designer").length}
          </h2>
        </div>

      </div>

      {/* Member Cards */}
      {loading ? (
        <p>
          {isTamil
            ? "குழு உறுப்பினர்கள் ஏற்றப்படுகின்றனர்..."
            : "Loading team members..."}
        </p>
      ) : (
        <div className="project-cards">

          {filtered.map((member) => (
            <div className="project-card" key={member._id}>

              <div className="card-top">
                <div className="folder-icon">
                  <Users color="#8b5cf6" />
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(member._id)}
                  title={isTamil ? "உறுப்பினரை நீக்கவும்" : "Delete member"}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  <Trash2 size={18} color="#ef4444" />
                </button>
              </div>

              <h3>{member.name}</h3>

              <p className="project-description">
                {member.email}
              </p>

              <span className="category">
                {translateRole(member.role)}
              </span>

            </div>
          ))}

          {filtered.length === 0 && (
            <p>
              {isTamil
                ? "உறுப்பினர்கள் யாரும் கிடைக்கவில்லை."
                : "No members found."}
            </p>
          )}

        </div>
      )}

    </div>
  );
}