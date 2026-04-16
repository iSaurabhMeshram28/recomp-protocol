import React from "react";
import { C, F } from "../theme";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[ErrorBoundary]", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ fontFamily: F, background: C.bg, color: C.text, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: C.red, marginBottom: 12 }}>Something went wrong</div>
            <div style={{ fontSize: 11, color: C.textDim, marginBottom: 20, lineHeight: 1.6 }}>
              {this.state.error?.message || "An unexpected error occurred."}
            </div>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); }}
              style={{ padding: "12px 24px", background: C.accent, color: "#fff", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: F, cursor: "pointer", letterSpacing: 0.5, textTransform: "uppercase" }}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
