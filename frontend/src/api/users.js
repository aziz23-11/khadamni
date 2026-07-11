import client, { API_BASE_URL } from "./client";

export async function uploadAvatar(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await client.post("/users/me/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function uploadSavedCv(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await client.post("/users/me/cv", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function deleteSavedCv() {
  const response = await client.delete("/users/me/cv");
  return response.data;
}

/** Full, absolute URL for an avatar/asset path returned by the backend (e.g. "/uploads/avatars/xyz.png"). */
export function resolveAssetUrl(path) {
  if (!path) return null;
  return `${API_BASE_URL}${path}`;
}

/** Triggers a browser download of the user's saved CV via the authenticated endpoint. */
export async function downloadSavedCv(filename) {
  const response = await client.get("/users/me/cv/download", { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "cv.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
