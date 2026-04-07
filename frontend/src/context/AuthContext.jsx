import { createContext, useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

export const AuthContext = createContext({
  user: null,
  isLoading: true,
  register: async () => {},
  login: async () => {},
  logout: async () => {},
});

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await request("/auth/me", { method: "GET" });
        setUser(data.user);
      } catch (_error) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const register = async (formData) => {
    const data = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify(formData),
    });

    setUser(data.user);
    return data.user;
  };

  const login = async (formData) => {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify(formData),
    });

    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await request("/auth/logout", { method: "POST" });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
