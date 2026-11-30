
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api"
).replace(/\/+$/, "");

let csrf = null;

// Get CSRF token from Spring Boot
async function getCsrf() {
  if (csrf) return csrf;

  const response = await fetch(`${API_URL}/auth/csrf`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`CSRF request failed: ${response.status}`);
  }

  const data = await response.json();

  if (!data.token || !data.headerName) {
    throw new Error("Invalid CSRF token response.");
  }

  csrf = data;
  return csrf;
}

// Common API request function
export async function apiRequest(path, options = {}) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_URL}${normalizedPath}`;

  const method = (options.method || "GET").toUpperCase();

  const headers = { ...options.headers };

  // Add JSON content type when a request has a body
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  // Add CSRF token to POST, PUT, PATCH and DELETE requests
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const token = await getCsrf();
    headers[token.headerName] = token.token;
  }

  const response = await fetch(url, {
    ...options,
    method,
    credentials: "include",
    headers,
    cache: "no-store",
  });

  // Read response
  const responseText = await response.text();

  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  // Handle errors
  if (!response.ok) {
    // Clear cached CSRF token if forbidden
    if (response.status === 403) {
      csrf = null;
    }

    // Redirect to login if session has expired
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !["/auth/login", "/auth/logout"].includes(normalizedPath)
    ) {
      window.location.replace("/login");
    }

    // Extract error message from Spring Boot response
    let errorMessage = null;

    if (typeof data === "object" && data !== null) {
      errorMessage =
        data.message ||
        data.detail ||
        data.error ||
        null;
    } else if (typeof data === "string") {
      errorMessage = data;
    }

    // Create error with HTTP status
    const error = new Error(
      errorMessage ||
        (response.status === 409
          ? "Cannot delete this course because students are enrolled in it."
          : `Request failed: ${response.status} ${response.statusText}`)
    );

    error.status = response.status;

    throw error;
  }

  // Return null for successful DELETE (204 No Content)
  if (response.status === 204 || !responseText) {
    return null;
  }

  return data;
}
