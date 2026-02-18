"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DataFlowDiagram } from "@/components/systems/DataFlowDiagram";
import { ArrowLeft, Zap } from "lucide-react";

export default function SystemsPage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            <span className="text-lg font-bold tracking-tight">DepotOS</span>
          </div>
          <span className="text-xs text-muted-foreground">
            Systems & Data Architecture
          </span>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="space-y-2 mb-8">
          <h1 className="text-2xl font-bold">Data Flow Architecture</h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            DepotOS unifies five core data systems into a single operational
            dashboard. Each system provides real-time or near-real-time data
            that feeds into the multi-agent AI pipeline for intelligent
            decision support.
          </p>
        </div>

        <DataFlowDiagram />

        {/* Footer note */}
        <div className="mt-12 pt-6 border-t border-border/30">
          <p className="text-xs text-muted-foreground">
            This is a demo application built for the TransLink TechStrat case
            competition. All data is simulated. In production, each system
            would connect via the protocols listed above, with appropriate
            authentication, rate limiting, and failover mechanisms.
          </p>
        </div>
      </main>
    </div>
  );
}
