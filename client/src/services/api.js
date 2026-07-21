// src/services/api.js

const defaultHeaders = {
  "Content-Type": "application/json",
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `HTTP Error: ${response.status}`);
  }

  return data;
};

export const apiGet = async (url) => {
  const response = await fetch(url);

  return handleResponse(response);
};

export const apiPost = async (url, body) => {
  const response = await fetch(url, {
    method: "POST",
    headers: defaultHeaders,
    body: JSON.stringify(body),
  });

  return handleResponse(response);
};

export const apiPut = async (url, body) => {
  const response = await fetch(url, {
    method: "PUT",
    headers: defaultHeaders,
    body: JSON.stringify(body),
  });

  return handleResponse(response);
};

export const apiDelete = async (url) => {
  const response = await fetch(url, {
    method: "DELETE",
  });

  return handleResponse(response);
};