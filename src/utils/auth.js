export function isAuthenticated() {
  const token = localStorage.getItem("token");
  if (!token) return false;
  
  try {
    return true;
  } catch (err) {
    return false;
  }
}

export function getUser() {
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/auth";
}