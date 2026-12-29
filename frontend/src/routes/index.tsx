import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";
import { Sidebar } from "@/components/Sidebar";
import { AuthModal } from "@/components/AuthModal";
import { DashboardView } from "@/components/DashboardView";
import { ImportsView } from "@/components/ImportsView";
import { RunsView } from "@/components/RunsView";
import { ResultsView } from "@/components/ResultsView";
import { AuditView } from "@/components/AuditView";
import { UserManagementView } from "@/components/UserManagementView";
import { SettingsView } from "@/components/SettingsView";
import { BackendHealthIndicator } from "@/components/BackendHealthIndicator";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Shield, AlertTriangle, X, Menu, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ActiveTab =
  "dashboard" | "imports" | "runs" | "results" | "audit" | "users" | "settings";

export const Route = createFileRoute("/")({
  component: Index,
});

const ADMIN_ONLY_TABS: ActiveTab[] = ["imports", "audit", "users", "settings"];

const GUEST_NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: "dashboard", label: "Home" },
  { id: "runs", label: "Runs" },
  { id: "results", label: "Results" },
];

function Index() {
  const {
    isAdmin,
    user,
    isAuthenticated,
    sessionExpired,
    dismissSessionExpired,
    authModalOpen,
    setAuthModalOpen,
    openLoginModal,
  } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [selectedRunId, setSelectedRunId] = useState<number | undefined>(undefined);
  const [bankImportId, setBankImportId] = useState<number | undefined>(undefined);
  const [internalImportId, setInternalImportId] = useState<number | undefined>(undefined);

  // Automatic RBAC redirect: if non-admin attempts an ADMIN-only tab, redirect to dashboard
  useEffect(() => {
    if (!isAdmin && ADMIN_ONLY_TABS.includes(activeTab)) {
      setActiveTab("dashboard");
    }
  }, [isAdmin, activeTab]);

  const handleNavigate = (tab: ActiveTab, runId?: number) => {
    if (!isAdmin && ADMIN_ONLY_TABS.includes(tab)) {
      setActiveTab("dashboard");
      return;
    }
    if (runId !== undefined) {
      setSelectedRunId(runId);
    }
    setActiveTab(tab);
    setMobileSidebarOpen(false);
  };

  const handleProceedToRun = (bId: number, iId: number) => {
    setBankImportId(bId);
    setInternalImportId(iId);
    setActiveTab("runs");
    setMobileSidebarOpen(false);
  };

  const handleViewRunResults = (runId: number) => {
    setSelectedRunId(runId);
    setActiveTab("results");
    setMobileSidebarOpen(false);
  };

  const pageTitles: Record<ActiveTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: "Financial Dashboard",
      subtitle: "Reconciliation operations, performance metrics & recent activity",
    },
    imports: {
      title: "File Imports",
      subtitle: "Upload bank statements and internal accounting ledgers",
    },
    runs: {
      title: "Reconciliation Runs",
      subtitle: "Execute and monitor multi-pass transaction matching runs",
    },
    results: {
      title: "Results & Reports",
      subtitle: "Transaction outcomes, financial variance breakdown and CSV export",
    },
    audit: {
      title: "Audit Trail",
      subtitle: "Append-only compliance log of all reconciliation and administrative events",
    },
    users: {
      title: "User Management",
      subtitle: "Provision application accounts with role-based access control",
    },
    settings: {
      title: "Platform Specifications",
      subtitle: "Engine architecture, matching rule hierarchy and system constraints",
    },
  };

  const currentMeta = pageTitles[activeTab] || pageTitles.dashboard;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-row antialiased overflow-x-hidden">
      {/* Hide Sidebar for unauthenticated guests; show for signed-in ADMIN / VIEWER */}
      {isAuthenticated && (
        <Sidebar
          activeTab={activeTab}
          onTabChange={handleNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Main Content Arena */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ml-0 ${
          isAuthenticated ? (sidebarCollapsed ? "md:ml-16" : "md:ml-64") : ""
        }`}
      >
        {/* Session Expired Banner */}
        {sessionExpired && (
          <div className="bg-secondary border-b border-border px-4 sm:px-6 py-2.5 text-xs text-foreground flex items-center justify-between shrink-0 z-30">
            <div className="flex items-center gap-2 flex-wrap">
              <AlertTriangle className="h-4 w-4 shrink-0 text-foreground" />
              <span className="font-medium">
                Your session has expired. Please sign in again to continue.
              </span>
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-3 text-[11px] ml-1 rounded-full bg-card"
                onClick={openLoginModal}
              >
                Sign In
              </Button>
            </div>
            <button
              type="button"
              onClick={dismissSessionExpired}
              className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted transition-colors"
              title="Dismiss"
              aria-label="Dismiss session expired notice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Top Navigation: Floating Pill Header for Guests, Workspace Header when Authenticated */}
        {!isAuthenticated ? (
          <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-sm border-b border-border/70">
            <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
              {/* Brand */}
              <button
                type="button"
                onClick={() => handleNavigate("dashboard")}
                className="flex items-center gap-2.5 shrink-0 cursor-pointer group focus-visible:outline-none"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-mono font-semibold text-xs tracking-tight shadow-xs">
                  RX
                </div>
                <span className="font-semibold tracking-tight text-foreground text-base">
                  ReconcileX
                </span>
              </button>

              {/* Centered Floating Pill Nav (Desktop/Tablet) */}
              <nav
                aria-label="Primary"
                className="hidden md:flex items-center gap-1 rounded-full border border-border bg-card px-1.5 py-1 shadow-xs"
              >
                {GUEST_NAV_ITEMS.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "bg-secondary text-foreground font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              {/* Right Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <BackendHealthIndicator className="hidden sm:inline-flex rounded-full" />
                <ThemeToggle />
                <Button
                  size="sm"
                  onClick={openLoginModal}
                  className="rounded-full h-9 px-4 text-xs font-semibold gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </Button>
              </div>
            </div>

            {/* Mobile Nav Strip */}
            <nav
              aria-label="Mobile primary"
              className="flex md:hidden items-center justify-between gap-2 border-t border-border/60 px-4 py-2 bg-background"
            >
              <div className="flex items-center gap-1">
                {GUEST_NAV_ITEMS.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "bg-card text-foreground border border-border font-semibold shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <BackendHealthIndicator className="sm:hidden rounded-full text-[11px] px-2 py-0.5" />
            </nav>
          </header>
        ) : (
          <header className="sticky top-0 z-20 h-16 border-b border-border bg-background/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Mobile Hamburger Toggle Button */}
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="p-1.5 rounded-lg border border-border bg-card text-foreground hover:bg-secondary md:hidden shrink-0"
                title="Open navigation menu"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-muted-foreground truncate">
                    Workspace
                  </span>
                  <span className="text-border">/</span>
                  <span className="font-medium text-foreground truncate">
                    {currentMeta.title}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {user && (
                <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-card border border-border text-[11px] font-mono text-muted-foreground">
                  <Shield className="h-3.5 w-3.5 text-foreground" />
                  <span className="font-medium text-foreground">{user.username}</span>
                  <span className="text-border">•</span>
                  <span
                    className={`inline-flex items-center px-1.5 py-0.2 rounded-full font-semibold text-[10px] border border-border ${
                      isAdmin
                        ? "bg-accent text-accent-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
              )}
              <BackendHealthIndicator className="rounded-full" />
              <ThemeToggle />
            </div>
          </header>
        )}

        {/* Dynamic Screen Viewport */}
        <main
          className={`flex-1 overflow-x-hidden ${
            !isAuthenticated && activeTab === "dashboard"
              ? "px-4 sm:px-6 py-8 sm:py-12"
              : "p-3.5 sm:p-6"
          }`}
        >
          {activeTab === "dashboard" && <DashboardView onNavigate={handleNavigate} />}
          {activeTab === "imports" && isAdmin && (
            <ImportsView onProceedToRun={handleProceedToRun} />
          )}
          {activeTab === "runs" && (
            <RunsView
              initialBankImportId={bankImportId}
              initialInternalImportId={internalImportId}
              onViewRunResults={handleViewRunResults}
            />
          )}
          {activeTab === "results" && <ResultsView initialRunId={selectedRunId} />}
          {activeTab === "audit" && isAdmin && <AuditView />}
          {activeTab === "users" && isAdmin && <UserManagementView />}
          {activeTab === "settings" && isAdmin && <SettingsView />}
        </main>

        {/* Global Footer */}
        <footer className="border-t border-border py-3.5 px-4 sm:px-6 bg-background text-[12px] text-muted-foreground">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-center sm:text-left">
              <span className="font-semibold text-foreground">ReconcileX</span>
              <span className="text-border">—</span>
              <span>Deterministic Financial Reconciliation Engine</span>
            </div>
            <div className="text-[11px] font-mono text-muted-foreground">
              Append-Only Audit Enforced
            </div>
          </div>
        </footer>
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
}
