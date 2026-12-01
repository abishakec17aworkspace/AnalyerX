
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Generate AI insights for a dataset
export const generateAIInsights = async (datasetId, version = "original") => {
  const response = await API.post(
    `/AI/insights/${datasetId}`,
    null,
    {
      params: { version },
    }
  );

  return response.data;
};

// Ask Gemini a question about the selected dataset
export const askDatasetQuestion = async (
  datasetId,
  question,
  version = "original"
) => {
  const response = await API.post(
    `/AI/ask/${datasetId}`,
    { question },
    {
      params: { version },
    }
  );

  return response.data;
};
