import { useState, useEffect } from "react";

import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import Team from "./pages/Team";
import Calendar from "./pages/Calendar";
import Reports from "./pages/Reports";
import SettingsPage from "./pages/Settings";
import AI from "./pages/AI";
import Auth from "./pages/Auth";

import { getProjects } from "./services/projectServices";
import { getTasks } from "./services/taskServices";
import { getMembers } from "./services/teamServices";

import {
  LanguageProvider,
  useLanguage
} from "./context/LanguageContext";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  CalendarDays,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  Clock,
  CircleCheck,
  ListTodo,
  TrendingUp,
  BarChart3,
  LogOut,
  Sparkles
} from "lucide-react";

function AppContent() {
  const { t, language } = useLanguage();
  const isTamil = language === "Tamil";

  const [currentPage, setCurrentPage] = useState("Dashboard");
  const [openProjectForm, setOpenProjectForm] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("devflowToken")
  );

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("devflowToken");
    localStorage.removeItem("devflowUser");
    setIsLoggedIn(false);
    setCurrentPage("Dashboard");
  };

  useEffect(() => {
    if (!isLoggedIn || currentPage !== "Dashboard") return;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setDashboardError("");

        const [projectData, taskData, memberData] =
          await Promise.all([
            getProjects(),
            getTasks(),
            getMembers()
          ]);

        setProjects(projectData || []);
        setTasks(taskData || []);
        setMembers(memberData || []);

      } catch (error) {
        console.error("Dashboard Error:", error);
        setDashboardError(
          error.message || "Failed to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [isLoggedIn, currentPage]);

  if (!isLoggedIn) {
    return <Auth onLogin={() => setIsLoggedIn(true)} />;
  }

  const completedTasks = tasks.filter(
    task => task.status?.toLowerCase() === "completed"
  );

  const pendingTasks = tasks.filter(
    task => task.status?.toLowerCase() !== "completed"
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueTasks = tasks.filter(task => {
    if (
      !task.dueDate ||
      task.status?.toLowerCase() === "completed"
    ) {
      return false;
    }

    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return !isNaN(dueDate.getTime()) && dueDate < today;
  });

  const completionRate = tasks.length
    ? Math.round(
        (completedTasks.length / tasks.length) * 100
      )
    : 0;

  const activeProjects = projects.filter(
    project => project.status?.toLowerCase() !== "completed"
  );

  const recentTasks = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 4);

  const getTaskStatusClass = (status) => {
    const value = status?.toLowerCase();

    if (value === "completed") return "done";
    if (value === "in progress") return "progress";

    return "pending";
  };

  return (
    <div className="app">

      {/* Sidebar */}

      <aside className="sidebar">

        <h2 className="logo">✦ DevFlow</h2>

        <p className="menu-label">
          {isTamil ? "பணியிடம்" : "WORKSPACE"}
        </p>

        <nav>

          <a
            onClick={() => setCurrentPage("Dashboard")}
            className={currentPage === "Dashboard" ? "active" : ""}
          >
            <LayoutDashboard size={19} />
            {t("dashboard")}
          </a>

          <a
            onClick={() => setCurrentPage("Projects")}
            className={currentPage === "Projects" ? "active" : ""}
          >
            <FolderKanban size={19} />
            {t("projects")}
          </a>

          <a
            onClick={() => setCurrentPage("Tasks")}
            className={currentPage === "Tasks" ? "active" : ""}
          >
            <CheckSquare size={19} />
            {t("tasks")}
          </a>

          <a
            onClick={() => setCurrentPage("Team")}
            className={currentPage === "Team" ? "active" : ""}
          >
            <Users size={19} />
            {t("team")}
          </a>

          <a
            onClick={() => setCurrentPage("Calendar")}
            className={currentPage === "Calendar" ? "active" : ""}
          >
            <CalendarDays size={19} />
            {t("calendar")}
          </a>

          <a
            onClick={() => setCurrentPage("Reports")}
            className={currentPage === "Reports" ? "active" : ""}
          >
            <BarChart3 size={19} />
            {t("reports")}
          </a>

          <a
            onClick={() => setCurrentPage("AI")}
            className={currentPage === "AI" ? "active" : ""}
          >
            <Sparkles size={19} />
            {t("ai")}
          </a>

          <a
            onClick={() => setCurrentPage("Settings")}
            className={currentPage === "Settings" ? "active" : ""}
          >
            <Settings size={19} />
            {t("settings")}
          </a>

        </nav>

        <div className="sidebar-bottom">

          <a onClick={handleLogout}>
            <LogOut size={19} />
            {t("logout")}
          </a>

          <a onClick={() => setCurrentPage("Settings")}>
            <Settings size={19} />
            {t("settings")}
          </a>

          <div className="profile">
            <div className="avatar">D</div>

            <div>
              <strong>Dev Admin</strong>
              <small>
                {isTamil ? "நிர்வாகி" : "Administrator"}
              </small>
            </div>
          </div>

        </div>

      </aside>

      {/* Main Content */}

      <main className="main">

        {currentPage === "Projects" ? (
          <Projects
            openForm={openProjectForm}
            onFormOpened={() => setOpenProjectForm(false)}
          />
        ) : currentPage === "Tasks" ? (
          <Tasks />
        ) : currentPage === "Team" ? (
          <Team />
        ) : currentPage === "Calendar" ? (
          <Calendar />
        ) : currentPage === "Reports" ? (
          <Reports />
        ) : currentPage === "Settings" ? (
          <SettingsPage />
        ) : currentPage === "AI" ? (
          <AI />
        ) : (

          <>

            {/* Dashboard Header */}

            <header className="topbar">

              <div>
                <span className="breadcrumb">
                  {isTamil ? "பணியிடம்" : "Workspace"} / {t("dashboard")}
                </span>

                <h2>{t("dashboard")}</h2>
              </div>

              <div className="top-actions">

                <button
                  className="icon-btn"
                  onClick={() => {
                    const query = prompt(
                      isTamil
                        ? "தேட வேண்டிய Project அல்லது Task பெயரை உள்ளிடவும்:"
                        : "Enter project or task name to search:"
                    );

                    if (query) {
                      const foundProject = projects.find(p =>
                        p.name.toLowerCase().includes(query.toLowerCase())
                      );

                      const foundTask = tasks.find(t =>
                        (t.title || t.name || "")
                          .toLowerCase()
                          .includes(query.toLowerCase())
                      );

                      if (foundProject) {
                        alert(
                          (isTamil ? "திட்டம் கிடைத்தது: " : "Project found: ") +
                          foundProject.name
                        );

                        setCurrentPage("Projects");

                      } else if (foundTask) {
                        alert(
                          (isTamil ? "பணி கிடைத்தது: " : "Task found: ") +
                          (foundTask.title || foundTask.name)
                        );

                        setCurrentPage("Tasks");

                      } else {
                        alert(
                          isTamil
                            ? "பொருந்தக்கூடிய Project அல்லது Task கிடைக்கவில்லை."
                            : "No matching project or task found."
                        );
                      }
                    }
                  }}
                >
                  <Search size={19} />
                </button>

                <button
                  className="icon-btn"
                  onClick={() => {
                    const overdueTasks = tasks.filter(task => {
                      const dueDate = task.dueDate
                        ? new Date(task.dueDate)
                        : null;

                      return (
                        dueDate &&
                        dueDate < new Date() &&
                        task.status !== "Completed"
                      );
                    });

                    const pendingTasks = tasks.filter(
                      task => task.status !== "Completed"
                    );

                    alert(
                      (isTamil
                        ? "அறிவிப்புகள் 🔔\n\n"
                        : "Notifications 🔔\n\n") +
                      (isTamil ? "காலக்கெடு கடந்த பணிகள்: " : "Overdue Tasks: ") +
                      overdueTasks.length +
                      "\n" +
                      (isTamil ? "நிலுவையில் உள்ள பணிகள்: " : "Pending Tasks: ") +
                      pendingTasks.length
                    );
                  }}
                >
                  <Bell size={19} />
                </button>

                <button
                  className="create-btn"
                  onClick={() => {
                    setOpenProjectForm(true);
                    setCurrentPage("Projects");
                  }}
                >
                  <Plus size={18} />
                  {isTamil ? "திட்டத்தை உருவாக்கு" : "Create Project"}
                </button>

              </div>

            </header>

            {/* Welcome Section */}

            <section className="welcome">

              <div>
                <span className="text-sm font-semibold text-indigo-600">
                  {isTamil ? "DEVFLOW பணியிடம்" : "DEVFLOW WORKSPACE"}
                </span>

                <h1 className="mt-2">
                  {isTamil
                    ? `${t("welcome")} Admin 👋`
                    : `${t("welcome")} back, Admin 👋`}
                </h1>

                <p>
                  {isTamil
                    ? "இன்றைய உங்கள் திட்டங்களின் நிலை இதோ."
                    : "Here's what's happening with your projects today."}
                </p>
              </div>

              <span className="date">
                {new Date().toLocaleDateString(
                  isTamil ? "ta-IN" : "en-IN",
                  {
                    month: "long",
                    year: "numeric"
                  }
                )}
              </span>

            </section>

            {/* Dashboard Data */}

            {loading ? (

              <p>
                {isTamil
                  ? "Dashboard விவரங்கள் ஏற்றப்படுகின்றன..."
                  : "Loading dashboard data..."}
              </p>

            ) : dashboardError ? (

              <p style={{ color: "red" }}>
                {dashboardError}
              </p>

            ) : (

              <>

                {/* Statistics Cards */}

                <section className="stats">

                  <Stat
                    icon={<FolderKanban size={24} />}
                    label={isTamil ? "மொத்த திட்டங்கள்" : "Total Projects"}
                    value={projects.length}
                    note={
                      isTamil
                        ? `${activeProjects.length} செயலில் உள்ள திட்டங்கள்`
                        : `${activeProjects.length} active projects`
                    }
                  />

                  <Stat
                    icon={<ListTodo size={24} />}
                    label={isTamil ? "மொத்த பணிகள்" : "Total Tasks"}
                    value={tasks.length}
                    note={
                      isTamil
                        ? `${pendingTasks.length} நிலுவையில் உள்ள பணிகள்`
                        : `${pendingTasks.length} tasks pending`
                    }
                  />

                  <Stat
                    icon={<CircleCheck size={24} />}
                    label={isTamil ? "முடிக்கப்பட்டவை" : "Completed"}
                    value={completedTasks.length}
                    note={
                      isTamil
                        ? `${completionRate}% நிறைவு`
                        : `${completionRate}% completion`
                    }
                  />

                  <Stat
                    icon={<Clock size={24} />}
                    label={isTamil ? "காலக்கெடு கடந்த பணிகள்" : "Overdue Tasks"}
                    value={overdueTasks.length}
                    note={
                      isTamil ? "கவனம் தேவை" : "Needs attention"
                    }
                  />

                </section>

                {/* Projects and Team Overview */}

                <section className="content-grid">

                  {/* Active Projects */}

                  <div className="panel projects-panel bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300">

                    <div className="panel-heading flex items-center justify-between gap-3 mb-6">

                      <div>
                        <h3>
                          {isTamil ? "செயலில் உள்ள திட்டங்கள்" : "Active Projects"}
                        </h3>

                        <p>
                          {isTamil
                            ? "உங்கள் குழுவின் முன்னேற்றத்தைக் கண்காணிக்கவும்"
                            : "Track your team's progress"}
                        </p>
                      </div>

                      <button
                        className="text-btn"
                        onClick={() => setCurrentPage("Projects")}
                      >
                        {isTamil ? "அனைத்தையும் காண்க" : "View all"}
                        <ArrowUpRight size={15} />
                      </button>

                    </div>

                    {activeProjects.length === 0 ? (

                      <p>
                        {isTamil
                          ? "செயலில் உள்ள திட்டங்கள் எதுவும் இல்லை."
                          : "No active projects found."}
                      </p>

                    ) : (

                      activeProjects.slice(0, 4).map(project => (

                        <div className="project" key={project._id}>

                          <div className="project-top">

                            <div>
                              <strong>{project.name}</strong>

                              <small>
                                {project.category || (isTamil ? "திட்டம்" : "Project")}
                              </small>
                            </div>

                            <span>
                              {project.progress || 0}%
                            </span>

                          </div>

                          <div className="progress-track">
                            <div
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    Number(project.progress) || 0
                                  )
                                )}%`,
                                background: project.color || "#8b5cf6"
                              }}
                            />
                          </div>

                          <small>
                            {project.progress || 0}%
                            {isTamil ? " முடிக்கப்பட்டது" : " completed"}
                          </small>

                        </div>

                      ))

                    )}

                  </div>

                  {/* Team Overview */}

                  <div className="panel activity-panel bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300">

                    <div className="panel-heading flex items-center justify-between gap-3 mb-6">

                      <div>
                        <h3>
                          {isTamil ? "குழு கண்ணோட்டம்" : "Team Overview"}
                        </h3>

                        <p>
                          {isTamil ? "பணியிடச் சுருக்கம்" : "Workspace summary"}
                        </p>
                      </div>

                      <TrendingUp size={22} className="text-indigo-600" />

                    </div>

                    <div className="productivity-number text-5xl font-extrabold text-indigo-600 mt-5 mb-2">
                      {members.length}
                    </div>

                    <p className="muted">
                      {isTamil ? "மொத்த குழு உறுப்பினர்கள்" : "Total Team Members"}
                    </p>

                    <div className="progress-track mt-5">
                      <div
                        style={{
                          width: `${completionRate}%`,
                          background: "#10b981"
                        }}
                      />
                    </div>

                    <p className="muted mt-3">
                      {isTamil ? "பணி நிறைவு: " : "Task completion: "}
                      {completionRate}%
                    </p>

                  </div>

                </section>

                {/* Recent Tasks */}

                <section className="panel tasks-panel bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mt-6 hover:shadow-lg transition-all duration-300">

                  <div className="panel-heading flex items-center justify-between gap-3 mb-6">

                    <div>
                      <h3>
                        {isTamil ? "சமீபத்திய பணிகள்" : "Recent Tasks"}
                      </h3>

                      <p>
                        {isTamil
                          ? "உங்கள் பணியிடத்தின் சமீபத்திய பணிகள்"
                          : "Latest tasks from your workspace"}
                      </p>
                    </div>

                    <button
                      className="text-btn"
                      onClick={() => setCurrentPage("Tasks")}
                    >
                      {isTamil ? "அனைத்தையும் காண்க" : "View all"}
                      <ArrowUpRight size={15} />
                    </button>

                  </div>

                  {recentTasks.length === 0 ? (

                    <p>
                      {isTamil
                        ? "பணிகள் எதுவும் இல்லை. உங்கள் முதல் பணியை உருவாக்குங்கள்!"
                        : "No tasks found. Create your first task!"}
                    </p>

                  ) : (

                    recentTasks.map(task => (
                    
                      <div
                        className="task-row flex items-center justify-between gap-4 py-4 border-b border-gray-100 last:border-0"
                        key={task._id}
                      >

                        <div className="min-w-0">
                          <strong className="block truncate">
                            {task.title || task.name}
                          </strong>

                          <small>
                            {isTamil
                              ? `${task.priority === "High" ? "அதிக" : task.priority === "Low" ? "குறைந்த" : "சாதாரண"} முன்னுரிமை`
                              : `${task.priority || "Normal"} Priority`}
                          </small>
                        </div>

                        <span
                          className={`status ${getTaskStatusClass(task.status)}`}
                        >
                          {isTamil
                            ? task.status?.toLowerCase() === "completed"
                              ? "முடிந்தது"
                              : task.status?.toLowerCase() === "in progress"
                                ? "நடைபெறுகிறது"
                                : "தொடங்கவில்லை"
                            : task.status || "To Do"}
                        </span>

                        </div>

                    ))

                  )}

                </section>

              </>

            )}

          </>

        )}

      </main>

    </div>
  );
}

/* Statistics Card Component */

function Stat({ icon, label, value, note }) {
  return (
    <div className="stat-card group hover:-translate-y-1 hover:shadow-xl transition-all duration-300 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="stat-icon w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
        {icon}
      </div>

      <p className="text-gray-500 font-medium text-sm">
        {label}
      </p>

      <h2 className="text-3xl font-bold text-gray-800 mt-2">
        {value}
      </h2>

      <small className="text-gray-500 block mt-2">
        {note}
      </small>

    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;