const BASE_URL = "http://localhost:8080";

async function request(path, options = {}) {
  try {
    const res = await fetch(BASE_URL + path, {
      headers: { "Content-Type": "application/json" },
      ...options
    });

    if (!res.ok) throw new Error(await res.text());

    if (res.status === 204) return null;
    return await res.json();
  } catch (e) {
    console.error(e);
    alert("Error: " + e.message);
    throw e;
  }
}

export const api = {
  get: (url) => request(url),
  post: (url, body) => request(url, { method: "POST", body: JSON.stringify(body) }),
  put: (url, body) => request(url, { method: "PUT", body: JSON.stringify(body) }),
  patch: (url, body) => request(url, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (url) => request(url, { method: "DELETE" }),
};