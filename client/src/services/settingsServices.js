const API_URL = "http://localhost:5000/api/settings";

const getHeaders = () => {
  const token = localStorage.getItem("devflowToken");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export const getSettings = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to load profile");
  }

  return data.user;
};

export const updateSettings = async (settingsData) => {
  const response = await fetch(API_URL, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(settingsData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update settings");
  }

  return data.user;
};