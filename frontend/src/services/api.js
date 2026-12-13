
const API_URL = "http://127.0.0.1:8000";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("access_token");

  const headers = {
    ...options.headers
  };

  // Add JWT authentication
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Set JSON content type unless uploading FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    window.location.href = "/login";

    throw new Error("Session expired. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong.");
  }

  return data;
}
