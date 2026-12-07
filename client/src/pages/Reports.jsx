import { useState, useEffect } from "react";

import {
  BarChart3,
  FolderKanban,
  CheckSquare,
  CircleCheck,
  Clock,
  TrendingUp,
  Users
} from "lucide-react";

import { getProjects } from "../services/projectServices";
import { getTasks } from "../services/taskServices";
import { getMembers } from "../services/teamServices";

import { useLanguage } from "../context/LanguageContext";

export default function Reports() {
  const { language } = useLanguage();
  const isTamil = language === "Tamil";

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load report data from MongoDB
  useEffect(() => {
    const loadReports = async () => {
      try {
        setError("");

        const [projectData, taskData, memberData] =
          await Promise.all([
            getProjects(),
            getTasks(),
            getMembers()
          ]);

        setProjects(Array.isArray(projectData) ? projectData : []);
        setTasks(Array.isArray(taskData) ? taskData : []);
        setMembers(Array.isArray(memberData) ? memberData : []);

      } catch (err) {
        setError(
          err.message ||
          (isTamil ? "அறிக்கைகளை ஏற்ற முடியவில்லை" : "Failed to load reports")
        );
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const totalProjects = projects.length;
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    task => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    task => task.status !== "Completed"
  ).length;

  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  const overdueTasks = tasks.filter(
    task =>
      task.dueDate &&
      task.dueDate < todayString &&
      task.status !== "Completed"
  ).length;

  const completion = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // Last 7 days productivity
  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));

    const dateKey = [
      day.getFullYear(),
      String(day.getMonth() + 1).padStart(2, "0"),
      String(day.getDate()).padStart(2, "0")
    ].join("-");

    const dayTasks = tasks.filter(task => {
      if (!task.createdAt) return false;

      const createdDate = new Date(task.createdAt);

      const createdKey = [
        createdDate.getFullYear(),
        String(createdDate.getMonth() + 1).padStart(2, "0"),
        String(createdDate.getDate()).padStart(2, "0")
      ].join("-");

      return createdKey === dateKey;
    });

    const dayName = day.toLocaleDateString(
      isTamil ? "ta-IN" : "en-US",
      { weekday: "short" }
    );

    return {
      day: dayName,
      completed: dayTasks.filter(
        task => task.status === "Completed"
      ).length,
      pending: dayTasks.filter(
        task => task.status !== "Completed"
      ).length
    };
  });

  const maxWeeklyValue = Math.max(
    1,
    ...weeklyData.flatMap(item => [
      item.completed,
      item.pending
    ])
  );

  if (loading) {
    return (
      <div className="projects-page">
        <h2>
          {isTamil ? "அறிக்கைகள் ஏற்றப்படுகின்றன..." : "Loading Reports..."}
        </h2>
      </div>
    );
  }

  return (
    <div className="projects-page">

      {/* Header */}
      <div className="projects-header">
        <div>
          <h1>
            {isTamil ? "அறிக்கைகள் மற்றும் பகுப்பாய்வு" : "Reports & Analytics"}
          </h1>

          <p>
            {isTamil
              ? "திட்ட முன்னேற்றம் மற்றும் குழுவின் செயல்திறனைக் கண்காணிக்கவும்."
              : "Track project progress and team productivity."}
          </p>
        </div>

        <span className="category">
          {isTamil ? "வாராந்திர கண்ணோட்டம்" : "Weekly Overview"}
        </span>
      </div>

      {/* Error */}
      {error && (
        <p style={{ color: "#ef4444", margin: "12px 0" }}>
          {error}
        </p>
      )}

      {/* Summary Cards */}
      <div className="project-summary">

        <div>
          <FolderKanban color="#8b5cf6" />
          <span>
            {isTamil ? "மொத்த திட்டங்கள்" : "Total Projects"}
          </span>
          <h2>{totalProjects}</h2>
        </div>

        <div>
          <CheckSquare color="#0ea5e9" />
          <span>
            {isTamil ? "மொத்த பணிகள்" : "Total Tasks"}
          </span>
          <h2>{totalTasks}</h2>
        </div>

        <div>
          <CircleCheck color="#10b981" />
          <span>
            {isTamil ? "முடிக்கப்பட்ட பணிகள்" : "Completed Tasks"}
          </span>
          <h2>{completedTasks}</h2>
        </div>

        <div>
          <Clock color="#f59e0b" />
          <span>
            {isTamil ? "நிலுவையில் உள்ள பணிகள்" : "Pending Tasks"}
          </span>
          <h2>{pendingTasks}</h2>
        </div>

        <div>
          <Users color="#8b5cf6" />
          <span>
            {isTamil ? "குழு உறுப்பினர்கள்" : "Team Members"}
          </span>
          <h2>{members.length}</h2>
        </div>

      </div>

      {/* Task Completion */}
      <div className="project-card">

        <div className="panel-heading">
          <div>
            <h3>
              {isTamil ? "பணி நிறைவு" : "Task Completion"}
            </h3>

            <p>
              {isTamil
                ? "மொத்த பணிகளின் நிறைவு விகிதம்"
                : "Overall task completion rate"}
            </p>
          </div>

          <TrendingUp color="#10b981" />
        </div>

        <h1>{completion}%</h1>

        <div className="progress-track">
          <div
            style={{
              width: `${completion}%`,
              background: "#10b981"
            }}
          />
        </div>

        <p className="project-description">
          {completedTasks} {isTamil ? "பணிகள் / மொத்தம்" : "out of"}{" "}
          {totalTasks}{" "}
          {isTamil ? "பணிகள் முடிக்கப்பட்டுள்ளன." : "tasks completed."}
        </p>

      </div>

      {/* Weekly Productivity */}
      <div
        className="project-card"
        style={{ marginTop: "20px" }}
      >

        <div className="panel-heading">
          <div>
            <h3>
              {isTamil ? "வாராந்திர செயல்திறன்" : "Weekly Productivity"}
            </h3>

            <p>
              {isTamil
                ? "கடந்த 7 நாட்களின் பணி செயல்பாடுகள்"
                : "Task activity throughout the last 7 days"}
            </p>
          </div>

          <BarChart3 color="#8b5cf6" />
        </div>

        <div className="report-chart">

          {weeklyData.map((item, index) => (
            <div className="report-bar-item" key={index}>

              <div className="report-bars">

                <div
                  className="report-bar completed-bar"
                  style={{
                    height: `${(item.completed / maxWeeklyValue) * 100}%`
                  }}
                  title={`${isTamil ? "முடிக்கப்பட்டவை" : "Completed"}: ${item.completed}`}
                />

                <div
                  className="report-bar pending-bar"
                  style={{
                    height: `${(item.pending / maxWeeklyValue) * 100}%`
                  }}
                  title={`${isTamil ? "நிலுவையில் உள்ளவை" : "Pending"}: ${item.pending}`}
                />

              </div>

              <small>{item.day}</small>

            </div>
          ))}

        </div>

        <div className="report-legend">
          <span>
            🟢 {isTamil ? "முடிக்கப்பட்டவை" : "Completed"}
          </span>

          <span>
            🟣 {isTamil ? "நிலுவையில் உள்ளவை" : "Pending"}
          </span>
        </div>

      </div>

      {/* Additional Statistics */}
      <div
        className="project-summary"
        style={{ marginTop: "20px" }}
      >

        <div>
          <span>
            {isTamil ? "காலக்கெடு கடந்த பணிகள்" : "Overdue Tasks"}
          </span>
          <h2>{overdueTasks}</h2>
        </div>

        <div>
          <span>
            {isTamil ? "பணி நிறைவு விகிதம்" : "Completion Rate"}
          </span>
          <h2>{completion}%</h2>
        </div>

      </div>

    </div>
  );
}