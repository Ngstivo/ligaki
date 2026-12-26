"use client";
export default function Failure({ reset }: { reset: () => void }) {
  return (
    <main className="page">
      <h1>Temporarily unavailable</h1>
      <p>We couldn’t load this page.</p>
      <button className="cta" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
