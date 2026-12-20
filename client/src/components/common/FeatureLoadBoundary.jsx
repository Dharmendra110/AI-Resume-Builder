import { Component } from "react";

// A rejected optional feature chunk must not replace the entire editor.
export default class FeatureLoadBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}
