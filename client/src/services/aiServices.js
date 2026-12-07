const API_URL = "http://localhost:5000/api/ai/generate";

export const generateAIResponse = async (prompt) => {
  const token = localStorage.getItem("devflowToken");

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ prompt }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "AI request failed");
  }

  return data.response;
};