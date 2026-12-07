import { useState, useEffect } from "react";

import {
  Plus,
  Search,
  FolderKanban,
  CalendarDays,
  X,
  Trash2,
} from "lucide-react";

import {
  getProjects,
  createProject,
  deleteProject,
} from "../services/projectServices.js";

import { useLanguage } from "../context/LanguageContext";

export default function Projects({ openForm, onFormOpened }) {
  const { language } = useLanguage();
  const isTamil = language === "Tamil";

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(openForm || false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Development");
  const [description, setDescription] = useState("");

  // Open project form from parent component
  useEffect(() => {
    if (openForm) {
      setShowForm(true);
      onFormOpened?.();
    }
  }, [openForm, onFormOpened]);

  // Load projects from MongoDB
  useEffect(() => {
    async function loadProjects() {
      try {
        setLoading(true);

        const data = await getProjects();

        setProjects(data);
        setError("");
      } catch (err) {
        setError(
          err.message ||
          (isTamil ? "திட்டங்களை ஏற்ற முடியவில்லை" : "Unable to load projects")
        );
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  // Create new project
  async function addProject(e) {
    e.preventDefault();

    if (!name.trim()) {
      setError(
        isTamil
          ? "திட்டத்தின் பெயரை உள்ளிடவும்"
          : "Please enter a project name"
      );
      return;
    }

    try {
      const newProject = await createProject({
        name: name.trim(),
        category,
        description: description.trim(),
      });

      setProjects((prev) => [newProject, ...prev]);

      setName("");
      setCategory("Development");
      setDescription("");
      setShowForm(false);
      setError("");
    } catch (err) {
      setError(
        err.message ||
        (isTamil ? "திட்டத்தை உருவாக்க முடியவில்லை" : "Unable to create project")
      );
    }
  }

  // Delete project
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      isTamil
        ? "இந்த திட்டத்தை நிச்சயமாக நீக்க வேண்டுமா?"
        : "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) return;

    try {
      await deleteProject(id);

      setProjects((prev) =>
        prev.filter((project) => project._id !== id)
      );

      setError("");
    } catch (err) {
      setError(
        err.message ||
        (isTamil ? "திட்டத்தை நீக்க முடியவில்லை" : "Unable to delete project")
      );
    }
  }

  // Search projects
  const filtered = projects.filter((project) =>
    project.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="projects-page">

      {/* Page Header */}
      <div className="projects-header">
        <div>
          <h1>{isTamil ? "திட்டங்கள்" : "Projects"}</h1>
          <p>
            {isTamil
              ? "உங்கள் குழுவின் அனைத்து திட்டங்களையும் நிர்வகித்து கண்காணிக்கவும்."
              : "Manage and track all your team projects."}
          </p>
        </div>

        <button
          className="create-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          {isTamil ? "புதிய திட்டம்" : "New Project"}
        </button>
      </div>

      {/* Search */}
      <div className="project-search">
        <Search size={19} />

        <input
          placeholder={
            isTamil ? "திட்டங்களைத் தேடுங்கள்..." : "Search projects..."
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Error Message */}
      {error && (
        <p className="error-message" style={{ color: "red" }}>
          {error}
        </p>
      )}

      {/* Create Project Form */}
      {showForm && (
        <form
          className="new-project-form"
          onSubmit={addProject}
        >
          <div className="form-heading">
            <h3>
              {isTamil ? "புதிய திட்டத்தை உருவாக்கவும்" : "Create New Project"}
            </h3>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>
          </div>

          <label>
            {isTamil ? "திட்டத்தின் பெயர்" : "Project Name"}
          </label>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              isTamil ? "திட்டத்தின் பெயரை உள்ளிடவும்" : "Enter project name"
            }
            required
          />

          <label>
            {isTamil ? "விளக்கம்" : "Description"}
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              isTamil
                ? "திட்டத்தின் விளக்கத்தை எழுதவும்..."
                : "Write project description..."
            }
            rows={3}
          />

          <label>
            {isTamil ? "வகை" : "Category"}
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Development">
              {isTamil ? "மேம்பாடு" : "Development"}
            </option>

            <option value="Design">
              {isTamil ? "வடிவமைப்பு" : "Design"}
            </option>

            <option value="Marketing">
              {isTamil ? "சந்தைப்படுத்தல்" : "Marketing"}
            </option>

            <option value="Product">
              {isTamil ? "தயாரிப்பு" : "Product"}
            </option>
          </select>

          <button
            className="create-btn"
            type="submit"
          >
            {isTamil ? "திட்டத்தை உருவாக்கவும்" : "Create Project"}
          </button>
        </form>
      )}

      {/* Project Summary */}
      <div className="project-summary">

        <div>
          <span>
            {isTamil ? "மொத்த திட்டங்கள்" : "Total Projects"}
          </span>
          <h2>{projects.length}</h2>
        </div>

        <div>
          <span>
            {isTamil ? "செயல்பாட்டில்" : "In Progress"}
          </span>
          <h2>
            {
              projects.filter(
                (p) => p.status === "In Progress"
              ).length
            }
          </h2>
        </div>

        <div>
          <span>
            {isTamil ? "முடிக்கப்பட்டவை" : "Completed"}
          </span>
          <h2>
            {
              projects.filter(
                (p) => p.status === "Completed"
              ).length
            }
          </h2>
        </div>

      </div>

      {/* Project Cards */}
      <div className="project-cards">

        {loading && (
          <p>
            {isTamil ? "திட்டங்கள் ஏற்றப்படுகின்றன..." : "Loading projects..."}
          </p>
        )}

        {!loading && filtered.map((project) => (

          <div
            className="project-card"
            key={project._id}
          >

            <div className="card-top">

              <div className="folder-icon">
                <FolderKanban
                  color={project.color || "#8b5cf6"}
                />
              </div>

              <button
                className="more-btn"
                onClick={() => handleDelete(project._id)}
                title={isTamil ? "திட்டத்தை நீக்கவும்" : "Delete Project"}
                type="button"
              >
                <Trash2 size={18} />
              </button>

            </div>

            <span className="category">
              {project.category}
            </span>

            <h3>{project.name}</h3>

            <p className="project-description">
              {project.description}
            </p>

            <div className="card-progress">
              <span>
                {isTamil ? "முன்னேற்றம்" : "Progress"}
              </span>

              <strong>
                {project.progress ?? 0}%
              </strong>
            </div>

            <div className="progress-track">

              <div
                style={{
                  width: `${project.progress ?? 0}%`,
                  background: project.color || "#8b5cf6",
                }}
              />

            </div>

            <div className="card-footer">

              <span className="status-label">
                {project.status === "Planning"
                  ? (isTamil ? "திட்டமிடல்" : "Planning")
                  : project.status === "In Progress"
                  ? (isTamil ? "செயல்பாட்டில்" : "In Progress")
                  : project.status === "Completed"
                  ? (isTamil ? "முடிக்கப்பட்டது" : "Completed")
                  : project.status || (isTamil ? "திட்டமிடல்" : "Planning")}
              </span>

              <span>
                <CalendarDays size={13} />
                {project.date || (isTamil ? "தேதி அமைக்கப்படவில்லை" : "Not set")}
              </span>

            </div>

          </div>

        ))}

        {!loading && filtered.length === 0 && (
          <p>
            {isTamil ? "திட்டங்கள் எதுவும் கிடைக்கவில்லை." : "No projects found."}
          </p>
        )}

      </div>

    </div>
  );
}