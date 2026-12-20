export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000/chat";
export const API_BASE_URL = BACKEND_URL.replace(/\/chat\/?$/, "");
