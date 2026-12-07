import { createContext, useContext, useState, useEffect } from "react";

const LanguageContext = createContext();

const translations = {
  English: {
    dashboard: "Dashboard",
    projects: "Projects",
    tasks: "My Tasks",
    team: "Team Members",
    calendar: "Calendar",
    reports: "Reports",
    ai: "AI Assistant",
    settings: "Settings",
    welcome: "Welcome",
    save: "Save Settings",
    notifications: "Notifications",
    appearance: "Appearance",
    language: "Language",
    logout: "Logout",
    profile: "Profile Settings"
  },

  Tamil: {
    dashboard: "முகப்புப் பலகை",
    projects: "திட்டங்கள்",
    tasks: "எனது பணிகள்",
    team: "குழு உறுப்பினர்கள்",
    calendar: "நாட்காட்டி",
    reports: "அறிக்கைகள்",
    ai: "AI உதவியாளர்",
    settings: "அமைப்புகள்",
    welcome: "வரவேற்கிறோம்",
    save: "அமைப்புகளைச் சேமிக்கவும்",
    notifications: "அறிவிப்புகள்",
    appearance: "தோற்றம்",
    language: "மொழி",
    logout: "வெளியேறு",
    profile: "சுயவிவர அமைப்புகள்"
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(
    localStorage.getItem("devflowLanguage") || "English"
  );

  useEffect(() => {
    localStorage.setItem("devflowLanguage", language);
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] || translations.English[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}