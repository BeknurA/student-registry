import { Component, type ReactNode } from 'react';

/** A page loaded on demand can fail to arrive. Without a boundary that would blank the whole application. */
export class PageBoundary extends Component<{ children: ReactNode }, { hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override render() {
    if (!this.state.hasFailed) return this.props.children;
    return (
      <p className="message" role="alert">
        This page could not be opened. <a href="">Reload it</a> to try again.
      </p>
    );
  }
}
