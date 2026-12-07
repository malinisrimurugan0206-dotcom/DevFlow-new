import { useState, useEffect } from "react";

import {
  Plus,
  Search,
  X,
  CheckSquare,
  Trash2
} from "lucide-react";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask
} from "../services/taskServices";

import { useLanguage } from "../context/LanguageContext";

export default function Tasks() {
  const { language } = useLanguage();
  const isTamil = language === "Tamil";

  const [tasks, setTasks] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("To Do");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load tasks from MongoDB
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getTasks();

      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message ||
        (isTamil ? "பணிகளை ஏற்ற முடியவில்லை" : "Failed to load tasks")
      );
    } finally {
      setLoading(false);
    }
  };

  // Create new task
  const addTask = async (e) => {
    e.preventDefault();

    if (!name.trim()) return;

    try {
      setError("");

      const newTask = await createTask({
        title: name.trim(),
        description,
        priority,
        status
      });

      setTasks((previousTasks) => [
        newTask,
        ...previousTasks
      ]);

      setName("");
      setDescription("");
      setPriority("Medium");
      setStatus("To Do");
      setShowForm(false);

    } catch (err) {
      setError(
        err.message ||
        (isTamil ? "பணியை உருவாக்க முடியவில்லை" : "Failed to create task")
      );
    }
  };

  // Update task status
  const changeStatus = async (task, newStatus) => {
    try {
      setError("");

      const updatedTask = await updateTask(task._id, {
        status: newStatus
      });

      setTasks((previousTasks) =>
        previousTasks.map((item) =>
          item._id === task._id ? updatedTask : item
        )
      );

    } catch (err) {
      setError(
        err.message ||
        (isTamil ? "பணியின் நிலையை மாற்ற முடியவில்லை" : "Failed to update task")
      );
    }
  };

  // Delete task
  const removeTask = async (id) => {
    const confirmDelete = window.confirm(
      isTamil
        ? "இந்த பணியை நிச்சயமாக நீக்க வேண்டுமா?"
        : "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await deleteTask(id);

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== id)
      );

    } catch (err) {
      setError(
        err.message ||
        (isTamil ? "பணியை நீக்க முடியவில்லை" : "Failed to delete task")
      );
    }
  };

  // Search tasks
  const filteredTasks = tasks.filter((task) =>
    (task.title || task.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const inProgressCount = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedCount = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  // Translate priority
  const translatePriority = (value) => {
    if (!isTamil) return value;

    const priorityNames = {
      High: "அதிகம்",
      Medium: "நடுத்தரம்",
      Low: "குறைவு"
    };

    return priorityNames[value] || value;
  };

  // Translate status
  const translateStatus = (value) => {
    if (!isTamil) return value;

    const statusNames = {
      "To Do": "செய்ய வேண்டியது",
      "In Progress": "செயல்பாட்டில்",
      "Completed": "முடிக்கப்பட்டது"
    };

    return statusNames[value] || value;
  };

  return (
    <div className="projects-page">

      {/* Page Header */}
      <div className="projects-header">
        <div>
          <h1>
            {isTamil ? "எனது பணிகள்" : "My Tasks"}
          </h1>

          <p>
            {isTamil
              ? "உங்கள் அனைத்து பணிகளையும் நிர்வகித்து கண்காணிக்கவும்."
              : "Manage and track all your tasks."}
          </p>
        </div>

        <button
          className="create-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          {isTamil ? "பணியை உருவாக்கவும்" : "Create Task"}
        </button>
      </div>

      {/* Search */}
      <div className="project-search">
        <Search size={19} />

        <input
          placeholder={
            isTamil ? "பணிகளைத் தேடுங்கள்..." : "Search tasks..."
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

      {/* Create Task Form */}
      {showForm && (
        <form
          className="new-project-form"
          onSubmit={addTask}
        >
          <div className="form-heading">
            <h3>
              {isTamil ? "புதிய பணியை உருவாக்கவும்" : "Create New Task"}
            </h3>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X size={20} />
            </button>
          </div>

          <label>
            {isTamil ? "பணியின் பெயர்" : "Task Name"}
          </label>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              isTamil ? "பணியின் பெயரை உள்ளிடவும்" : "Enter task name"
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
              isTamil ? "பணி விளக்கத்தை உள்ளிடவும்" : "Enter task description"
            }
            rows={3}
          />

          <label>
            {isTamil ? "முன்னுரிமை" : "Priority"}
          </label>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="High">
              {translatePriority("High")}
            </option>

            <option value="Medium">
              {translatePriority("Medium")}
            </option>

            <option value="Low">
              {translatePriority("Low")}
            </option>
          </select>

          <label>
            {isTamil ? "நிலை" : "Status"}
          </label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="To Do">
              {translateStatus("To Do")}
            </option>

            <option value="In Progress">
              {translateStatus("In Progress")}
            </option>

            <option value="Completed">
              {translateStatus("Completed")}
            </option>
          </select>

          <button className="create-btn" type="submit">
            {isTamil ? "பணியைச் சேர்க்கவும்" : "Add Task"}
          </button>
        </form>
      )}

      {/* Task Summary */}
      <div className="project-summary">

        <div>
          <span>
            {isTamil ? "மொத்த பணிகள்" : "Total Tasks"}
          </span>
          <h2>{tasks.length}</h2>
        </div>

        <div>
          <span>
            {isTamil ? "செயல்பாட்டில்" : "In Progress"}
          </span>
          <h2>{inProgressCount}</h2>
        </div>

        <div>
          <span>
            {isTamil ? "முடிக்கப்பட்டவை" : "Completed"}
          </span>
          <h2>{completedCount}</h2>
        </div>

      </div>

      {/* Task Cards */}
      <div className="project-cards">

        {loading ? (
          <p>
            {isTamil ? "பணிகள் ஏற்றப்படுகின்றன..." : "Loading tasks..."}
          </p>
        ) : filteredTasks.length === 0 ? (
          <p>
            {isTamil ? "பணிகள் எதுவும் கிடைக்கவில்லை." : "No tasks found."}
          </p>
        ) : (
          filteredTasks.map((task) => (

            <div
              className="project-card"
              key={task._id}
            >

              <div className="card-top">

                <div className="folder-icon">
                  <CheckSquare color="#8b5cf6" />
                </div>

                <button
                  type="button"
                  onClick={() => removeTask(task._id)}
                  title={isTamil ? "பணியை நீக்கவும்" : "Delete task"}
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
                {translatePriority(task.priority)}{" "}
                {isTamil ? "முன்னுரிமை" : "Priority"}
              </span>

              <h3>{task.title || task.name}</h3>

              <p className="project-description">
                {task.description}
              </p>

              <div className="card-footer">

                <select
                  className="status-label"
                  value={task.status}
                  onChange={(e) =>
                    changeStatus(task, e.target.value)
                  }
                >
                  <option value="To Do">
                    {translateStatus("To Do")}
                  </option>

                  <option value="In Progress">
                    {translateStatus("In Progress")}
                  </option>

                  <option value="Completed">
                    {translateStatus("Completed")}
                  </option>
                </select>

              </div>

            </div>

          ))
        )}

      </div>

    </div>
  );
}