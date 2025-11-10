"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { User, Bell, Shield, Edit2, Phone, Mail } from "lucide-react";

const API_URL = "/api/backend/settings"; // use Vite proxy (no CORS)

interface UserRow {
    id: number;
    email: string;
    name?: string;
    full_name?: string | null;
    role?: string;
    profile_picture?: string | null;
    phone_number?: string | null;
    phone?: string | null;
    status: "active" | "inactive" | "pending";
    email_notifications?: number;
    deadline_reminders?: number;
    new_submissions?: number;
    system_updates?: number;
    department?: string | null;
}

const Settings = () => {
    const userId = 1; // Replace with actual logged-in user logic
    const [user, setUser] = useState<any>({
        full_name: "",
        email: "",
        phone: "",
        department: "",
        profile_picture: "",
        role: "user",
        status: "active",
        email_notifications: 1,
        deadline_reminders: 1,
        new_submissions: 0,
        system_updates: 1,
    });
    const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
    const [statusSaving, setStatusSaving] = useState(false);

    // New: users list state for Account Status management
    const [users, setUsers] = useState<UserRow[]>([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [updatingIds, setUpdatingIds] = useState<number[]>([]);

    const isUpdating = (id: number) => updatingIds.includes(id);

    useEffect(() => {
        // fetch profile
        axios.get(`${API_URL}/get_user.php?id=${userId}`).then(res => {
            if (res.data?.status === "success") {
                // normalize fields to avoid null -> controlled input warnings
                const d = res.data.data;
                setUser({
                    full_name: d?.full_name ?? d?.name ?? "",
                    email: d?.email ?? "",
                    phone: d?.phone ?? d?.phone_number ?? "",
                    department: d?.department ?? "",
                    profile_picture: d?.profile_picture ?? "",
                    role: d?.role ?? "user",
                    status: d?.status ?? "active",
                    email_notifications: d?.email_notifications ?? 1,
                    deadline_reminders: d?.deadline_reminders ?? 1,
                    new_submissions: d?.new_submissions ?? 0,
                    system_updates: d?.system_updates ?? 1,
                    id: d?.id ?? userId,
                });
            }
        }).catch(() => {
            // keep UX friendly if endpoint is not available during design
        });

        fetchAllUsers();
    }, []);

    const fetchAllUsers = async () => {
        setUsersLoading(true);
        try {
            const res = await axios.get(`${API_URL}/get_users.php`);
            if (res.data && res.data.success) {
                // normalize user rows so status and fields are defined
                const normalized: UserRow[] = (res.data.users || []).map((u: any) => ({
                    id: Number(u.id),
                    email: u.email ?? "",
                    full_name: u.full_name ?? u.name ?? "",
                    name: u.name ?? "",
                    role: u.role ?? "user",
                    profile_picture: u.profile_picture ?? null,
                    phone: u.phone ?? u.phone_number ?? null,
                    status: (u.status === "active" || u.status === "inactive" || u.status === "pending") ? u.status : "pending",
                    email_notifications: Number(u.email_notifications ?? 1),
                    deadline_reminders: Number(u.deadline_reminders ?? 1),
                    new_submissions: Number(u.new_submissions ?? 0),
                    system_updates: Number(u.system_updates ?? 1),
                    department: u.department ?? null,
                }));
                setUsers(normalized);
            } else {
                setUsers([]);
            }
        } catch (err) {
            console.error("Failed to fetch users", err);
            setUsers([]);
        } finally {
            setUsersLoading(false);
        }
    };

    const handleProfileSave = async () => {
        await axios.post(`${API_URL}/update_profile.php`, { ...user, id: userId });
        alert("Profile updated!");
    };

    const handlePasswordChange = async () => {
        if (passwords.new !== passwords.confirm) {
            alert("New password and confirm password do not match"); return;
        }
        await axios.post(`${API_URL}/update_password.php`, {
            id: userId,
            current_password: passwords.current,
            new_password: passwords.new
        });
        alert("Password updated!");
        setPasswords({ current: "", new: "", confirm: "" });
    };

    const handleNotificationChange = async (field: string, value: boolean) => {
        const updated = { ...user, [field]: value ? 1 : 0 };
        setUser(updated);
        await axios.post(`${API_URL}/update_notifications.php`, {
            id: userId,
            email_notifications: updated.email_notifications,
            deadline_reminders: updated.deadline_reminders,
            new_submissions: updated.new_submissions,
            system_updates: updated.system_updates
        });
    };

    const handleStatusChange = (newStatus: string) => {
        setUser({ ...user, status: newStatus });
    };

    const saveStatus = async () => {
        if (!user?.id && !userId) return;
        setStatusSaving(true);
        try {
            const res = await axios.post(`${API_URL}/update_status.php`, { id: userId, status: user.status });
            if (res.data && res.data.success) {
                alert("Account status updated.");
            } else {
                alert(res.data?.message || "Failed to update status.");
            }
        } catch (err) {
            console.error(err);
            alert("Error updating account status.");
        } finally {
            setStatusSaving(false);
        }
    };

    // New: update single user's status handler
    const updateUserStatus = async (id: number, status: UserRow["status"]) => {
        // optimistic UI update
        setUsers(prev => prev.map(u => (u.id === id ? { ...u, status } : u)));
        setUpdatingIds(prev => Array.from(new Set([...prev, id])));

        try {
            const res = await axios.post(`${API_URL}/update_user_status.php`, { id, status }, { timeout: 10000 });

            // debug: log full server response for troubleshooting
            console.debug("updateUserStatus response:", res?.data);

            if (res?.data && res.data.success) {
                // if server returns canonical user object keep local state in sync
                if (res.data.user) {
                    setUsers(prev => prev.map(u => u.id === id ? ({ ...u, ...res.data.user }) as UserRow : u));
                }
                // optionally show a small success feedback (non-blocking)
            } else {
                // server returned a structured failure — show message and revert optimistic change
                const msg = res?.data?.message || res?.data?.error || "Failed to update user status on server.";
                console.warn("updateUserStatus failed:", msg, res?.data);
                alert(msg);
                await fetchAllUsers(); // rollback to authoritative state
            }
        } catch (err: any) {
            // network or unexpected error
            console.error("updateUserStatus error", err);
            // Prefer server-provided message if available
            const serverMsg = err?.response?.data?.message || err?.response?.data?.error;
            alert("Error updating user status: " + (serverMsg || err.message || "Network error"));
            await fetchAllUsers(); // rollback optimistic update
        } finally {
            setUpdatingIds(prev => prev.filter(x => x !== id));
        }
    };

    const initials = (name = "") => {
        return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
    };

    return (
        <div className="flex min-h-screen w-full">
            <DashboardSidebar />
            <main className="flex-1 ml-64 p-10 bg-gradient-to-b from-slate-50 via-slate-100 to-slate-50 font-sans">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-5xl font-extrabold mb-6" style={{ fontFamily: "'Poppins', system-ui, sans-serif" }}>
                        Settings
                    </h1>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left column - Profile 3D card */}
                        <div className="lg:col-span-5">
                            <div className="scene">
                                <div className="card-3d">
                                    <div className="card-inner">
                                        <div className="profile-top flex items-center gap-4">
                                            <div className="avatar ring">
                                                {user.profile_picture ? (
                                                    <img src={user.profile_picture} alt="avatar" className="w-full h-full object-cover rounded-full" />
                                                ) : (
                                                    <div className="initials">{initials(user.full_name ?? user.name ?? "U")}</div>
                                                )}
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-bold" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>{user.full_name ?? user.name ?? "Unnamed User"}</h2>
                                                <p className="text-sm text-muted-foreground flex items-center gap-2">
                                                    <Mail className="w-4 h-4 live-icon" /> {user.email ?? "—"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="profile-body mt-6 space-y-4">
                                            <div className="grid grid-cols-1 gap-3">
                                                <label className="block text-sm font-medium">Full name</label>
                                                <Input value={user.full_name ?? ""} onChange={e => setUser({ ...user, full_name: e.target.value })} className="rounded-md" />

                                                <label className="block text-sm font-medium mt-2">Email</label>
                                                <Input type="email" value={user.email ?? ""} onChange={e => setUser({ ...user, email: e.target.value })} className="rounded-md" />

                                                <label className="block text-sm font-medium mt-2">Phone</label>
                                                <Input type="tel" value={user.phone ?? ""} onChange={e => setUser({ ...user, phone: e.target.value })} className="rounded-md" />

                                                <label className="block text-sm font-medium mt-2">Department</label>
                                                <Input value={user.department ?? ""} onChange={e => setUser({ ...user, department: e.target.value })} className="rounded-md" />
                                            </div>

                                            <div className="flex items-center justify-between gap-4">
                                                <Button onClick={handleProfileSave} className="btn-3d px-6 py-2">
                                                    <Edit2 className="w-4 h-4 mr-2 live-icon" /> Save Profile
                                                </Button>
                                                <div className="text-sm text-slate-600">Last updated: <strong className="ml-1">—</strong></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Quick stats */}
                            <div className="mt-6 grid grid-cols-2 gap-4">
                                <Card className="shadow-soft-3d">
                                    <CardContent>
                                        <div className="flex items-center gap-3">
                                            <User className="w-6 h-6 text-primary live-icon" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Role</p>
                                                <p className="font-semibold">{user.role ?? "user"}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="shadow-soft-3d">
                                    <CardContent>
                                        <div className="flex items-center gap-3">
                                            <Phone className="w-6 h-6 text-primary live-icon" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Phone</p>
                                                <p className="font-semibold">{user.phone ?? "—"}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>

                        {/* Right column - Notifications, Status and Security */}
                        <div className="lg:col-span-7 space-y-6">
                            <Card className="p-6 shadow-3d">
                                <CardHeader className="p-0">
                                    <div className="flex items-center gap-3">
                                        <Bell className="h-6 w-6 text-amber-500 live-icon" />
                                        <CardTitle>Notification Preferences</CardTitle>
                                    </div>
                                    <CardDescription>Manage how you receive updates</CardDescription>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    {[
                                        { label: "Email Notifications", field: "email_notifications", icon: <Mail className="w-5 h-5 text-sky-500" /> },
                                        { label: "Deadline Reminders", field: "deadline_reminders", icon: <Bell className="w-5 h-5 text-rose-500" /> },
                                        { label: "New Submissions", field: "new_submissions", icon: <User className="w-5 h-5 text-emerald-500" /> },
                                        { label: "System Updates", field: "system_updates", icon: <Shield className="w-5 h-5 text-violet-500" /> },
                                    ].map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between py-4 border-b last:border-0">
                                            <div className="flex items-center gap-3">
                                                <div className="icon-wrap">{item.icon}</div>
                                                <div>
                                                    <p className="font-medium">{item.label}</p>
                                                    <p className="text-xs text-muted-foreground">Manage {item.label.toLowerCase()}</p>
                                                </div>
                                            </div>
                                            <Switch checked={!!user[item.field]} onCheckedChange={val => handleNotificationChange(item.field, val)} />
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Account Status Card - LIST ALL USERS and allow status change */}
                            <Card className="p-6 shadow-3d">
                                <CardHeader className="p-0">
                                    <div className="flex items-center gap-3">
                                        <User className="h-6 w-6 text-primary live-icon" />
                                        <CardTitle>Account Status</CardTitle>
                                    </div>
                                    <CardDescription>Manage access for all users</CardDescription>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <div className="space-y-4">
                                        {usersLoading ? (
                                            <div className="text-sm text-muted-foreground">Loading users...</div>
                                        ) : users.length === 0 ? (
                                            <div className="text-sm text-muted-foreground">No users found.</div>
                                        ) : (
                                            <div className="space-y-3">
                                                {users.map(u => (
                                                    <div key={u.id} className="flex items-center justify-between gap-3 p-3 rounded-md border bg-white/60">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-sm font-semibold">
                                                                {initials(u.full_name ?? u.name ?? u.email)}
                                                            </div>
                                                            <div>
                                                                <div className="font-medium">{u.full_name ?? u.name ?? "Unnamed"}</div>
                                                                <div className="text-xs text-muted-foreground">{u.email}</div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            <select
                                                                value={u.status}
                                                                onChange={(e) => updateUserStatus(u.id, e.target.value as UserRow["status"])}
                                                                className="border rounded px-3 py-1 text-sm"
                                                            >
                                                                <option value="active">Active</option>
                                                                <option value="inactive">Inactive</option>
                                                                <option value="pending">Pending</option>
                                                            </select>

                                                            <Button size="sm" variant="outline" onClick={() => updateUserStatus(u.id, u.status)}>
                                                                Save
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="p-6 shadow-3d">
                                <CardHeader className="p-0">
                                    <div className="flex items-center gap-3">
                                        <Shield className="h-6 w-6 text-sky-600 live-icon" />
                                        <CardTitle>Security Settings</CardTitle>
                                    </div>
                                    <CardDescription>Change your password</CardDescription>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <div className="grid gap-4">
                                        <div>
                                            <Label>Current Password</Label>
                                            <Input type="password" value={passwords.current} onChange={e => setPasswords({ ...passwords, current: e.target.value })} />
                                        </div>
                                        <div>
                                            <Label>New Password</Label>
                                            <Input type="password" value={passwords.new} onChange={e => setPasswords({ ...passwords, new: e.target.value })} />
                                        </div>
                                        <div>
                                            <Label>Confirm New Password</Label>
                                            <Input type="password" value={passwords.confirm} onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} />
                                        </div>

                                        <div className="flex justify-end">
                                            <Button onClick={handlePasswordChange} className="btn-3d px-6 py-2" variant="outline">
                                                Update Password
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                <style>{`
                    /* Fonts */
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Poppins:wght@400;600;800&display=swap');

                    :root{
                        --card-bg: rgba(255,255,255,0.75);
                        --glass-border: rgba(255,255,255,0.6);
                        --accent: linear-gradient(135deg,#7c3aed 0%,#06b6d4 100%);
                    }

                    main { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; }

                    /* 3D scene */
                    .scene { perspective: 1200px; }
                    .card-3d { transform-style: preserve-3d; transition: transform 0.45s cubic-bezier(.2,.9,.3,1), box-shadow 0.45s; }
                    .card-3d:hover { transform: rotateX(6deg) rotateY(-6deg) translateZ(2px); }
                    .card-inner {
                        background: linear-gradient(180deg, rgba(255,255,255,0.9), rgba(245,245,250,0.85));
                        border-radius: 16px;
                        padding: 22px;
                        box-shadow:
                          0 10px 30px rgba(2,6,23,0.08),
                          inset 0 1px 0 rgba(255,255,255,0.7);
                        border: 1px solid rgba(10,10,10,0.04);
                        transform: translateZ(30px);
                    }

                    .avatar {
                        width:72px;height:72px;border-radius:999px;overflow:hidden;display:flex;align-items:center;justify-content:center;
                        background: linear-gradient(135deg,#f8fafc,#eef2ff);
                        box-shadow: 0 6px 18px rgba(99,102,241,0.12);
                    }
                    .avatar .initials { font-weight:700;color:#0f172a;font-size:20px;letter-spacing:0.6px; }

                    /* live icon animation */
                    .live-icon { display:inline-block; transform-origin:center; animation: float 4s ease-in-out infinite; }
                    @keyframes float { 0%{transform:translateY(0)}50%{transform:translateY(-6px)}100%{transform:translateY(0)} }

                    /* soft 3D shadows for other cards */
                    .shadow-3d { border-radius:12px; overflow:hidden; border:1px solid rgba(15,23,42,0.04); box-shadow: 0 12px 30px rgba(2,6,23,0.06); }
                    .shadow-soft-3d { border-radius:12px; border:1px solid rgba(15,23,42,0.03); box-shadow: 0 8px 20px rgba(2,6,23,0.04); }

                    .btn-3d {
                        background: var(--accent);
                        color: white;
                        border-radius: 12px;
                        box-shadow: 0 8px 24px rgba(99,102,241,0.18);
                        display:inline-flex;align-items:center;
                        transition: transform 0.18s ease, box-shadow 0.18s ease;
                    }
                    .btn-3d:hover { transform: translateY(-3px); box-shadow: 0 18px 40px rgba(99,102,241,0.22); }

                    /* responsive tweaks */
                    @media (max-width: 1024px) {
                        .card-inner { padding: 18px; }
                    }
                `}</style>
            </main>
        </div>
    );
};

export default Settings;
