import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const apiClient = axios.create({ baseURL: API_BASE_URL });

export function assetUrl(relativePath) {
  if (!relativePath) return "";
  return `${API_BASE_URL}${relativePath}`;
}

export async function processImage({
  file,
  channelType,
  snrDb,
  kFactor,
  compressionType,
  compressionQuality,
}) {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("channelType", channelType);
  formData.append("snrDb", snrDb);
  formData.append("kFactor", kFactor);
  formData.append("compressionType", compressionType);
  formData.append("compressionQuality", compressionQuality);

  const { data } = await apiClient.post("/api/images/process", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.result;
}

export async function fetchHistory(limit = 20) {
  const { data } = await apiClient.get("/api/images/history", { params: { limit } });
  return data.results;
}

export async function deleteTransmission(id) {
  const { data } = await apiClient.delete(`/api/images/${id}`);
  return data;
}

export default apiClient;
