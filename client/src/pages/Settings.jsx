import { useState, useEffect } from "react";

import {
  User,
  Bell,
  Sun,
  Globe,
  Lock,
  Save
} from "lucide-react";

import {
  getSettings,
  updateSettings
} from "../services/settingsServices";

import { useLanguage } from "../context/LanguageContext";

export default function SettingsPage() {
  const { language, setLanguage, t } = useLanguage();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [theme, setTheme] = useState(
    localStorage.getItem("devflowTheme") || "Light"
  );

  const [notifications, setNotifications] = useState(
    localStorage.getItem("devflowNotifications") !== "false"
  );

  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const user = await getSettings();
        setName(user.name || "");
        setEmail(user.email || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      theme.toLowerCase()
    );

    localStorage.setItem("devflowTheme", theme);
  }, [theme]);

  // Handle browser notification permission
  useEffect(() => {
    if (!notifications) return;

    if (!("Notification" in window)) {
      setError("This browser does not support notifications.");
      return;
    }

    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [notifications]);

  // Show a test notification
  function testNotification() {
    if (!notifications) {
      setError("Please enable notifications first.");
      return;
    }

    if (!("Notification" in window)) {
      setError("Browser notifications are not supported.");
      return;
    }

    if (Notification.permission === "granted") {
      new Notification("DevFlow", {
        body: "Notifications are enabled successfully!"
      });

      setSuccess("Test notification sent successfully!");
      setError("");
    } else {
      setError(
        "Notification permission is not allowed. Please enable it in browser settings."
      );
    }
  }

  // Save settings
  async function saveSettings(e) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const updatedUser = await updateSettings({
        name,
        email,
        ...(password ? { password } : {})
      });

      setName(updatedUser.name);
      setEmail(updatedUser.email);

      localStorage.setItem("devflowTheme", theme);

      localStorage.setItem(
        "devflowNotifications",
        String(notifications)
      );

      localStorage.setItem("devflowLanguage", language);

      setPassword("");
      setSuccess("Settings saved successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="projects-page">
        <h2>Loading Settings...</h2>
      </div>
    );
  }

  return (
    <div className="projects-page">

      <div className="projects-header">
        <div>
          <h1>{t("settings")}</h1>
          <p>
            {language === "Tamil"
              ? "உங்கள் சுயவிவரம் மற்றும் பயன்பாட்டு அமைப்புகளை நிர்வகிக்கவும்."
              : "Manage your profile and application preferences."}
          </p>
        </div>
      </div>

      <form onSubmit={saveSettings}>

        {error && (
          <p style={{ color: "#ef4444" }}>
            {error}
          </p>
        )}

        {success && (
          <p style={{ color: "#10b981" }}>
            {success}
          </p>
        )}

        {/* Profile Settings */}
        <div className="project-card settings-section">

          <div className="settings-heading">
            <User color="#8b5cf6" />

            <div>
              <h3>{t("profile")}</h3>
              <p>
                {language === "Tamil"
                  ? "உங்கள் கணக்கு விவரங்களைப் புதுப்பிக்கவும்."
                  : "Update your account information."}
              </p>
            </div>
          </div>

          <label>
            {language === "Tamil" ? "முழுப் பெயர்" : "Full Name"}
          </label>

          <input
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />

          <label>
            {language === "Tamil" ? "மின்னஞ்சல் முகவரி" : "Email Address"}
          </label>

          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

        </div>

        {/* Appearance */}
        <div className="project-card settings-section">

          <div className="settings-heading">
            <Sun color="#f59e0b" />

            <div>
              <h3>{t("appearance")}</h3>
              <p>
                {language === "Tamil"
                  ? "உங்களுக்கு விருப்பமான தோற்றத்தைத் தேர்ந்தெடுக்கவும்."
                  : "Choose your preferred display theme."}
              </p>
            </div>
          </div>

          <select
            value={theme}
            onChange={e => setTheme(e.target.value)}
          >
            <option value="Light">
              {language === "Tamil" ? "வெளிச்சம்" : "Light"}
            </option>

            <option value="Dark">
              {language === "Tamil" ? "இருள்" : "Dark"}
            </option>
          </select>

        </div>

        {/* Notifications */}
        <div className="project-card settings-section">

          <div className="settings-heading">
            <Bell color="#0ea5e9" />

            <div>
              <h3>{t("notifications")}</h3>
              <p>
                {language === "Tamil"
                  ? "அறிவிப்பு விருப்பங்களை நிர்வகிக்கவும்."
                  : "Manage notification preferences."}
              </p>
            </div>
          </div>

          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={notifications}
              onChange={e => {
                setNotifications(e.target.checked);
                setError("");
                setSuccess("");
              }}
            />

            {language === "Tamil"
              ? "அறிவிப்புகளை இயக்கவும்"
              : "Enable notifications"}
          </label>

          <button
            type="button"
            className="create-btn"
            onClick={testNotification}
            disabled={!notifications}
            style={{ marginTop: "12px" }}
          >
            <Bell size={16} />

            {language === "Tamil"
              ? "சோதனை அறிவிப்பு"
              : "Test Notification"}
          </button>

        </div>

        {/* Language */}
        <div className="project-card settings-section">

          <div className="settings-heading">
            <Globe color="#10b981" />

            <div>
              <h3>{t("language")}</h3>
              <p>
                {language === "Tamil"
                  ? "உங்களுக்கு விருப்பமான மொழியைத் தேர்ந்தெடுக்கவும்."
                  : "Select your preferred language."}
              </p>
            </div>
          </div>

          <select
            value={language}
            onChange={e => {
              setLanguage(e.target.value);
              setError("");
              setSuccess("");
            }}
          >
            <option value="English">English</option>
            <option value="Tamil">தமிழ் (Tamil)</option>
          </select>

        </div>

        {/* Change Password */}
        <div className="project-card settings-section">

          <div className="settings-heading">
            <Lock color="#8b5cf6" />

            <div>
              <h3>
                {language === "Tamil"
                  ? "கடவுச்சொல்லை மாற்றவும்"
                  : "Change Password"}
              </h3>

              <p>
                {language === "Tamil"
                  ? "புதிய கடவுச்சொல்லை உள்ளிடவும்."
                  : "Enter a new password."}
              </p>
            </div>
          </div>

          <input
            type="password"
            placeholder={
              language === "Tamil"
                ? "புதிய கடவுச்சொல்லை உள்ளிடவும்"
                : "Enter new password"
            }
            value={password}
            onChange={e => setPassword(e.target.value)}
            minLength={6}
          />

        </div>

        {/* Save Settings */}
        <button
          className="create-btn settings-save"
          type="submit"
          disabled={saving}
        >
          <Save size={18} />

          {saving
            ? (language === "Tamil" ? "சேமிக்கிறது..." : "Saving...")
            : t("save")}
        </button>

      </form>
    </div>
  );
}