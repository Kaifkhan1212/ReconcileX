import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { createUserApi, getUsersApi } from "@/lib/api";
import { formatIndianNumber } from "@/lib/utils";
import type { CreateUserRequest, UserResponse, AppUserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Users,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  UserPlus,
} from "lucide-react";

export function UserManagementView() {
  const { token, isAdmin, user: currentUser } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AppUserRole>("VIEWER");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [users, setUsers] = useState<UserResponse[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const fetchUsers = async () => {
    if (!token || !isAdmin) return;
    setUsersLoading(true);
    setUsersError(null);
    try {
      const fetched = await getUsersApi(token);
      setUsers(fetched || []);
    } catch (err: unknown) {
      setUsersError(err instanceof Error ? err.message : "Failed to load application users.");
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    void fetchUsers();
  }, [token, isAdmin]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanUsername = username.trim();
    if (cleanUsername.length < 3 || cleanUsername.length > 100) {
      setErrorMessage("Username must be between 3 and 100 characters.");
      return;
    }

    if (password.length < 12) {
      setErrorMessage("Password must be at least 12 characters long.");
      return;
    }

    setLoading(true);
    try {
      const payload: CreateUserRequest = {
        username: cleanUsername,
        password,
        role,
      };

      const response = await createUserApi(payload, token);
      setSuccessMessage(`User '${response.username}' created with role ${response.role}.`);
      setUsername("");
      setPassword("");
      setUsers((prev) => [...prev, response]);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to create user.");
    } finally {
      setLoading(false);
    }
  };

  const copyUsername = (id: number, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="font-serif italic text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            Team Accounts &amp; Roles
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Create team accounts and review Administrator and Viewer access permissions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Create User Form */}
        <div className="lg:col-span-5 rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground">
                <UserPlus className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-foreground">Create Application User</h2>
            </div>
          </div>

          <form onSubmit={(e) => void handleCreateUser(e)} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="create-username" className="text-xs font-medium text-foreground">
                Username
              </Label>
              <Input
                id="create-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. auditor_john"
                disabled={loading}
                className="h-9 font-mono text-xs bg-background border-input text-foreground"
                required
              />
              <p className="text-[11px] text-muted-foreground">3 to 100 characters, unique in system</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="create-password" className="text-xs font-medium text-foreground">
                  Password
                </Label>
                <span className="text-[11px] text-muted-foreground font-mono">Min. 12 characters</span>
              </div>
              <div className="relative">
                <Input
                  id="create-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 12 characters"
                  disabled={loading}
                  className="h-9 font-mono text-xs bg-background border-input text-foreground pr-9"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5"
                  title={showPassword ? "Hide password" : "Show password"}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-foreground">User Role</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("VIEWER")}
                  className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${role === "VIEWER"
                      ? "border-ring bg-accent text-accent-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                    }`}
                >
                  <div className="text-xs font-semibold font-mono text-foreground">VIEWER</div>
                  <div className="text-[11px] mt-0.5 text-muted-foreground">Read-only reporting</div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("ADMIN")}
                  className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${role === "ADMIN"
                      ? "border-ring bg-accent text-accent-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                    }`}
                >
                  <div className="text-xs font-semibold font-mono text-foreground">ADMIN</div>
                  <div className="text-[11px] mt-0.5 text-muted-foreground">Full operations access</div>
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="flex items-start gap-2 p-3 text-xs rounded-lg bg-match-missing/10 text-match-missing border border-match-missing/25">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="flex items-center gap-2 p-3 text-xs rounded-lg bg-accent/60 text-foreground border border-border">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-9 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <span>{loading ? "Provisioning..." : "Provision User"}</span>
            </Button>
          </form>
        </div>

        {/* Right Column: Known Users & RBAC Matrix */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Application Users */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold text-foreground">
                  Application Users ({formatIndianNumber(users.length)})
                </h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void fetchUsers()}
                disabled={usersLoading}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                Refresh
              </Button>
            </div>

            <div>
              {usersLoading ? (
                <div className="p-8 text-center text-xs text-muted-foreground font-mono">
                  Loading application users...
                </div>
              ) : usersError ? (
                <div className="p-4 m-4 rounded-lg bg-match-missing/10 text-match-missing border border-match-missing/25 text-xs">
                  {usersError}
                </div>
              ) : users.length === 0 ? (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  No users found in database.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-secondary/60 text-muted-foreground font-mono text-[11px]">
                        <th className="py-2.5 px-3 font-semibold">USER ID</th>
                        <th className="py-2.5 px-3 font-semibold">USERNAME</th>
                        <th className="py-2.5 px-3 font-semibold">ROLE</th>
                        <th className="py-2.5 px-3 font-semibold">STATUS</th>
                        <th className="py-2.5 px-3 font-semibold text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono text-xs">
                      {users.map((u) => {
                        const isCurrent = currentUser?.username === u.username;
                        return (
                          <tr key={u.id} className="hover:bg-secondary/40 transition-colors">
                            <td className="py-2.5 px-3 font-semibold text-foreground tabular-nums">
                              #{u.id}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="font-semibold text-foreground mr-1.5">{u.username}</span>
                              {isCurrent && (
                                <span className="text-[10px] font-sans px-1.5 py-0.5 rounded-full bg-secondary text-foreground border border-border">
                                  current
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border border-border ${u.role === "ADMIN"
                                    ? "bg-accent text-accent-foreground"
                                    : "bg-secondary text-secondary-foreground"
                                  }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-sans">
                              <span className="inline-flex items-center gap-1.5 text-[11px] text-foreground">
                                Active
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => copyUsername(u.id, u.username)}
                                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                                title={copiedId === u.id ? "Copied username" : `Copy username ${u.username}`}
                                aria-label={`Copy username ${u.username}`}
                              >
                                {copiedId === u.id ? (
                                  <Check className="h-3.5 w-3.5 text-foreground" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Role-Based Access Control Matrix */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="text-xs font-semibold text-foreground">
                Role Permissions Matrix
              </h2>
              <div className="flex items-center gap-1.5 font-mono text-[10px]">
                <span className="px-2 py-0.5 rounded-full bg-accent text-accent-foreground border border-border">
                  ADMIN
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground border border-border">
                  VIEWER
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-secondary/60 text-muted-foreground font-mono text-[11px]">
                    <th className="py-2 px-2.5 font-medium">Capability</th>
                    <th className="py-2 px-2.5 font-medium text-center">ADMIN</th>
                    <th className="py-2 px-2.5 font-medium text-center">VIEWER</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {[
                    { cap: "Financial Dashboard & KPIs", admin: true, viewer: true },
                    { cap: "Reconciliation Runs History", admin: true, viewer: true },
                    { cap: "Transaction Results & Discrepancies", admin: true, viewer: true },
                    { cap: "Download Streamed CSV Reports", admin: true, viewer: true },
                    { cap: "Ingest Bank & Internal CSV Files", admin: true, viewer: false },
                    { cap: "Execute Multi-Pass Reconciliation Run", admin: true, viewer: false },
                    { cap: "Access Append-Only Audit Trail", admin: true, viewer: false },
                    { cap: "Create & Provision Users", admin: true, viewer: false },
                  ].map((row) => (
                    <tr key={row.cap} className="hover:bg-secondary/30">
                      <td className="py-2 px-2.5 text-foreground">{row.cap}</td>
                      <td className="py-2 px-2.5 text-center font-mono">
                        {row.admin ? (
                          <span className="text-foreground font-semibold">✓</span>
                        ) : (
                          <span className="text-muted-foreground">✕</span>
                        )}
                      </td>
                      <td className="py-2 px-2.5 text-center font-mono">
                        {row.viewer ? (
                          <span className="text-foreground font-semibold">✓</span>
                        ) : (
                          <span className="text-muted-foreground">✕</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
