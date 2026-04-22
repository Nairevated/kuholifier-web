"use client";

import Link from "next/link";
import type { ReactNode } from "react";

type AuthDemoPageProps = {
  title: string;
  children: ReactNode;
};

export function AuthDemoPage({
  title,
  children,
}: AuthDemoPageProps) {
  return (
    <div className="min-vh-100 d-flex flex-column text-light bg-success">
  
  {/* Header */}
  <header className="border-bottom border-secondary bg-dark bg-opacity-75 backdrop-blur">
    <div className="container-lg d-flex align-items-center justify-content-between py-3 px-4">
      
      <div>
        <p className="mb-0 text-uppercase text-secondary small" style={{ letterSpacing: "0.25em" }}>
          Login or Signup
        </p>
        <h1 className="mb-0 fs-4 fw-semibold text-white">{title}</h1>
      </div>

      <Link href="/" className="text-success fw-semibold text-decoration-none">
        Back home →
      </Link>

    </div>
  </header>

  {/* Main */}
  <main className="flex-grow-1 py-5">
    <div className="container-lg">
      <div className="row justify-content-center">

        {/* Right panel */}
        <div className="col-12 col-lg-6 d-flex flex-column gap-4">
          {children}
        </div>

      </div>
    </div>
  </main>
</div>
  );
}