const API_URL = import.meta.env.VITE_API_URL + "/api";

function getToken() {
  return localStorage.getItem("token");
}

function headers() {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Ошибка");
  }
  return data;
}

export async function register(login, password, full_name, phone, email) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password, full_name, phone, email }),
  });
  return handleResponse(response);
}

export async function login(login, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login, password }),
  });
  return handleResponse(response);
}

export async function getProfile() {
  const response = await fetch(`${API_URL}/auth/me`, {
    method: "GET",
    headers: headers(),
  });
  const data = await handleResponse(response);
  return data.user;
}

export async function updateProfile(data) {
  const response = await fetch(`${API_URL}/profile`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function getCourses() {
  const response = await fetch(`${API_URL}/courses`, {
    method: "GET",
    headers: headers(),
  });
  return handleResponse(response);
}

export async function getUserApplications() {
  const response = await fetch(`${API_URL}/applications/my`, {
    method: "GET",
    headers: headers(),
  });
  return handleResponse(response);
}

export async function createApplication(course_id, course_name, start_date, payment_method) {
  const response = await fetch(`${API_URL}/applications`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ course_id, course_name, start_date, payment_method }),
  });
  return handleResponse(response);
}

export async function addReview(applicationId, review) {
  const response = await fetch(`${API_URL}/applications/${applicationId}/review`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ review }),
  });
  return handleResponse(response);
}

export async function getAllApplications(status = "all", page = 1, limit = 10) {
  const response = await fetch(`${API_URL}/admin/applications?status=${status}&page=${page}&limit=${limit}`, {
    method: "GET",
    headers: headers(),
  });
  return handleResponse(response);
}

export async function updateApplicationStatus(applicationId, status) {
  const response = await fetch(`${API_URL}/admin/applications/${applicationId}/status`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ status }),
  });
  return handleResponse(response);
}

export async function getAdminStats() {
  const response = await fetch(`${API_URL}/admin/stats`, {
    method: "GET",
    headers: headers(),
  });
  return handleResponse(response);
}