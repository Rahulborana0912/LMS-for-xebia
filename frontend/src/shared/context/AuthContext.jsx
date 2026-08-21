import React, { createContext, useContext, useState, useEffect } from "react";

export const DEFAULT_STUDENT_ID = "s4";
const STORAGE_KEY = "xebia_lms_user";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error("[AuthContext] Failed to parse stored user session:", e);
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.error("[AuthContext] Failed to persist user session:", e);
    }
  }, [currentUser]);

  const login = (user) => {
    if (!user) return;
    const userSession = {
      id: user.id || (user.role === "student" ? DEFAULT_STUDENT_ID : "user-1"),
      name: user.name || "User",
      email: user.email || "",
      role: user.role || "student"
    };
    setCurrentUser(userSession);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userSession));
    } catch (e) {
      console.error("[AuthContext] Error saving user session:", e);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error("[AuthContext] Error clearing user session:", e);
    }
  };

  const value = {
    currentUser,
    isAuthenticated: Boolean(currentUser),
    login,
    logout,
    defaultStudentId: DEFAULT_STUDENT_ID
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
