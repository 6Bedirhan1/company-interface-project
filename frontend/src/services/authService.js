const API_URL = "http://localhost:5000/api";

// Token ile API isteği yapan helper fonksiyon
export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");
  
  const config = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Bir hata oluştu");
  }

  return data;
};

// Auth Service
export const register = async (data) => {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const login = async (data) => {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// Users Service (sadece admin kullanır)
export const getUsers = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return apiRequest(`/auth/users${queryString ? `?${queryString}` : ""}`);
};

// Employees Service
export const getEmployees = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return apiRequest(`/employees${queryString ? `?${queryString}` : ""}`);
};

export const getEmployee = async (id) => {
  return apiRequest(`/employees/${id}`);
};

export const createEmployee = async (data) => {
  return apiRequest("/employees", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateEmployee = async (id, data) => {
  return apiRequest(`/employees/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteEmployee = async (id) => {
  return apiRequest(`/employees/${id}`, {
    method: "DELETE",
  });
};

// Appointments Service
export const getAppointments = async () => {
  return apiRequest("/appointments");
};

export const getAvailableTimes = async (date) => {
  return apiRequest(`/appointments/available?date=${date}`);
};

export const createAppointment = async (data) => {
  return apiRequest("/appointments", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateAppointment = async (id, data) => {
  return apiRequest(`/appointments/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteAppointment = async (id) => {
  return apiRequest(`/appointments/${id}`, {
    method: "DELETE",
  });
};

// Tasks Service
export const getTasks = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return apiRequest(`/tasks${queryString ? `?${queryString}` : ""}`);
};

export const getTask = async (id) => {
  return apiRequest(`/tasks/${id}`);
};

export const createTask = async (data) => {
  return apiRequest("/tasks", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateTask = async (id, data) => {
  return apiRequest(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteTask = async (id) => {
  return apiRequest(`/tasks/${id}`, {
    method: "DELETE",
  });
};

// Location Service
export const getLocation = async () => {
  return apiRequest("/location");
};

export const updateLocation = async (data) => {
  return apiRequest("/location", {
    method: "PUT",
    body: JSON.stringify(data),
  });
};
