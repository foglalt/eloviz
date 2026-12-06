"use client";

import { useState, type ReactNode } from "react";

export function BibleReaderLayout({ heading, navigation, children, hasConnectedStudies }: {
  heading: ReactNode;
  navigation: ReactNode;
  children: ReactNode;
  hasConnectedStudies: boolean;
}) {
  const [showStudies, setShowStudies] = useState(false);

  return (
    <div className="bible-reader-grid" data-studies-visible={showStudies}>
      {heading}
      <aside className="bible-reader-navigation" aria-label="Olvasóeszközök">
        {navigation}
        {hasConnectedStudies && (
          <button className="bible-tool bible-study-toggle" type="button" aria-label="Kapcsolódó tanulmányok" aria-pressed={showStudies} aria-controls="bible-verses" onClick={() => setShowStudies((visible) => !visible)}>
            <span aria-hidden="true">{showStudies ? "−" : "+"}</span>
            <span className="bible-study-toggle__label"><span>Kapcsolódó </span>tanulmányok</span>
          </button>
        )}
      </aside>
      {children}
    </div>
  );
}
