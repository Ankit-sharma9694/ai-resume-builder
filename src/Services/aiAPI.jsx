import { apiConnector } from "./apiConnector";
import { aiEndpoints } from "./apis";

export async function generateAI(prompt) {
  const storedToken = localStorage.getItem("token");
  const token = storedToken ? JSON.parse(storedToken) : null;

  if (!token) {
    throw new Error("Please log in to use AI features");
  }

  const response = await apiConnector(
    "POST",
    aiEndpoints.GENERATE_API,
    { prompt },
    { Authorization: `Bearer ${token}` }
  );

  if (!response.data.success || typeof response.data.result !== "string") {
    throw new Error(response.data.message || "Failed to generate AI content");
  }

  return response.data.result;
}
