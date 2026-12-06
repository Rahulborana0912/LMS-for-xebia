import React, { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import App from "./App";
import { AuthProvider } from "@/shared/context/AuthContext";

function AppMounted({ children }) {
  useEffect(() => {
    const root = document.getElementById("root");
    if (root) root.dataset.appMounted = "true";
  }, []);
  return children;
}

class RootErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[Xebia LMS] Application render failed:", error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: "100vh", padding: "48px 24px", background: "#f8fafc", color: "#0f172a", fontFamily: "system-ui, sans-serif" }}>
          <section style={{ maxWidth: 760, margin: "8vh auto", background: "white", border: "1px solid #fecaca", borderRadius: 16, padding: 28, boxShadow: "0 8px 28px #0f172a12" }}>
            <h1 style={{ margin: "0 0 8px", fontSize: 22 }}>Xebia LMS could not render this page</h1>
            <p style={{ color: "#475569", margin: "0 0 16px" }}>A runtime error was caught instead of leaving a blank white screen.</p>
            <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", color: "#b91c1c", background: "#fff1f2", borderRadius: 10, padding: 14 }}>{String(this.state.error?.message || this.state.error)}</pre>
            <button onClick={() => window.location.reload()} style={{ background: "#6C1D5F", color: "white", border: 0, borderRadius: 8, padding: "10px 16px", fontWeight: 700, cursor: "pointer" }}>Reload application</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById("root");
createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <RootErrorBoundary>
          <AppMounted>
            <App />
          </AppMounted>
        </RootErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
