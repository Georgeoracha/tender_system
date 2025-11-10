import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { FileText, Users, TrendingUp, Clock, CheckCircle, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import amsolLogo from "./amsol.png";
import hrBg from "./hr-bg.jpg"; // add a professional HR/team photo at this path

const Dashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<{ name: string; email: string } | null>(null);
    const [recentTenders, setRecentTenders] = useState([]);
    const [statsData, setStatsData] = useState({
        activeTenders: 0,
        totalVendors: 0,
        submissions: 0,
        pendingReviews: 0,
    });
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const stats = [
        { title: "Active Tenders", value: statsData.activeTenders, icon: FileText, color: "text-primary", bg: "bg-primary/10" },
        { title: "Total Vendors", value: statsData.totalVendors, icon: Users, color: "text-accent", bg: "bg-accent/10" },
        { title: "Submissions", value: statsData.submissions, icon: CheckCircle, color: "text-green-500", bg: "bg-green-500/10" },
        { title: "Pending Reviews", value: statsData.pendingReviews, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
    ];

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
            navigate("/login");
            return;
        }
        setUser(JSON.parse(storedUser));

        const fetchTenders = async () => {
            try {
                const res = await fetch("http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/backend/get_tenders.php");
                const data = await res.json();
                console.log(data.tenders); // Array of tenders
                setRecentTenders(data.tenders);
            } catch (err) {
                console.error("Error fetching tenders", err);
            }
        };

        const fetchStats = async () => {
            try {
                const res = await fetch("http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/backend/get_dashboard_stats.php");
                const data = await res.json();
                setStatsData(data);
            } catch (err) {
                console.error("Error fetching dashboard stats", err);
            }
        };

        fetchStats();
        fetchTenders();
    }, [navigate]);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        console.log("Logout clicked");

        // Preferred backend logout URL (same host as other backend endpoints)
        const logoutUrl = "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/backend/logout.php";

        try {
            // Attempt server-side logout to clear session/cookies
            const res = await fetch(logoutUrl, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Accept": "application/json"
                }
            });

            // If server returns JSON with success boolean, you can use it. Otherwise treat any ok response as success.
            if (res.ok) {
                try {
                    const body = await res.json().catch(() => null);
                    console.log("Logout response body:", body);
                } catch {
                    // ignore parse errors
                }
            } else {
                console.warn("Logout endpoint returned non-OK status:", res.status);
            }
        } catch (err) {
            // Network or CORS error — log and proceed with client-side cleanup
            console.error("Logout request failed:", err);
        } finally {
            // Client-side cleanup (always do this)
            try {
                localStorage.removeItem("user");
            } catch (e) {
                console.warn("Could not clear localStorage user:", e);
            }
            setUser(null);
            setIsLoggingOut(false);
            // Ensure we go to the login route and reset state
            navigate("/login", { replace: true });
            // Optionally reload to ensure cookies cleared in some setups:
            // window.location.reload();
        }
    };

    return (
        <div className="flex min-h-screen w-full bg-muted/30">
            <DashboardSidebar />

            <main
                className="flex-1 ml-64 p-8 relative"
                style={{
                    backgroundImage: `linear-gradient(rgba(7,10,24,0.45), rgba(7,10,24,0.25)), url(${hrBg})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                    WebkitBackgroundSize: "cover",
                }}
            >
                {/* Top Navbar with beautiful background */}
                <header className="relative flex justify-between items-center mb-8 rounded-2xl shadow-sm p-4 sticky top-4 z-10 overflow-hidden border border-transparent">
                    {/* Decorative background layers */}
                    <div className="absolute inset-0 -z-10">
                        {/* Gradient base softened to allow photo to show through */}
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-700/40 via-violet-700/30 to-pink-600/30 opacity-95" />
                        {/* Soft radial highlight */}
                        <div className="absolute -top-16 -left-16 w-72 h-72 rounded-full bg-white/5 blur-3xl transform rotate-12" />
                        {/* Faint geometric SVG shape */}
                        <svg className="absolute -right-16 -bottom-12 w-80 h-80 opacity-14" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" aria-hidden>
                            <defs>
                                <linearGradient id="g1" x1="0" x2="1">
                                    <stop offset="0" stopColor="rgba(255,255,255,0.18)" />
                                    <stop offset="1" stopColor="rgba(255,255,255,0.04)" />
                                </linearGradient>
                            </defs>
                            <path fill="url(#g1)" d="M44.6,-24.7C58.2,-6.8,67.5,18.3,59.6,36.2C51.7,54.1,26.6,64.8,1.5,64.6C-23.6,64.4,-47.2,53.4,-59.2,34.9C-71.2,16.4,-71.6,-9.6,-58.7,-27.5C-45.9,-45.4,-20.5,-55.1,2.6,-56.5C25.6,-57.9,51.1,-51.6,44.6,-24.7Z" transform="translate(100 100)" />
                        </svg>
                        {/* Subtle vignette */}
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/10 pointer-events-none" />
                    </div>

                    <div className="flex items-center gap-3">
                        <img src={amsolLogo} alt="AMSOL Logo" className="h-10 w-10 rounded-full shadow-md ring-1 ring-white/30" />
                        <div>
                            <h1 className="text-2xl font-bold text-white drop-shadow-md">Dashboard Overview</h1>
                            <p className="text-sm text-white/90">Welcome back{user ? `, ${user.name}` : ""} 👋</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-xl backdrop-blur-sm">
                            <User className="w-5 h-5 text-white/90" />
                            <span className="text-sm text-white/90">{user?.email || "User"}</span>
                        </div>
                        <Button
                            onClick={handleLogout}
                            variant="destructive"
                            className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-red-500 hover:from-red-500 hover:to-rose-600 text-white font-semibold shadow-md"
                            disabled={isLoggingOut}
                        >
                            <LogOut className="w-4 h-4" />
                            {isLoggingOut ? "Logging out..." : "Logout"}
                        </Button>
                    </div>
                </header>

                {/* Stats Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in">
                    {stats.map((stat, idx) => (
                        <Card key={idx} className="hover:shadow-lg transition-all hover:-translate-y-1 bg-white/80 backdrop-blur-md">
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                                        <p className="text-3xl font-bold">{stat.value}</p>
                                    </div>
                                    <div className={`${stat.bg} ${stat.color} p-3 rounded-full`}>
                                        <stat.icon className="h-6 w-6" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Recent Tenders Section */}
                <Card className="bg-white/80 backdrop-blur-md animate-slide-up">
                    <CardHeader>
                        <CardTitle>Recent Tenders</CardTitle>
                        <CardDescription>Overview of the latest tender activities</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {recentTenders.map((tender, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-center justify-between p-4 border rounded-xl hover:bg-muted/40 transition-all"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-5 w-5 text-primary" />
                                            <div>
                                                <h4 className="font-semibold">{tender.title}</h4>
                                                <p className="text-sm text-muted-foreground">{tender.id}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-8">
                                        <div className="text-right">
                                            <p className="text-sm font-medium">Deadline</p>
                                            <p className="text-sm text-muted-foreground">{tender.deadline}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium">Submissions</p>
                                            <p className="text-sm text-muted-foreground">{tender.submissions}</p>
                                        </div>
                                        <div>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${tender.status === "Open"
                                                        ? "bg-primary/10 text-primary"
                                                        : tender.status === "Evaluating"
                                                            ? "bg-amber-500/10 text-amber-500"
                                                            : "bg-muted text-muted-foreground"
                                                    }`}
                                            >
                                                {tender.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Animations */}
                <style>
                    {`
          @keyframes fade-in {
            0% {opacity: 0; transform: translateY(10px);}
            100% {opacity: 1; transform: translateY(0);}
          }
          .animate-fade-in {
            animation: fade-in 0.6s ease-in-out;
          }

          @keyframes slide-up {
            0% {opacity: 0; transform: translateY(20px);}
            100% {opacity: 1; transform: translateY(0);}
          }
          .animate-slide-up {
            animation: slide-up 0.6s ease-in-out;
          }
        `}
                </style>
            </main>
        </div>
    );
};

export default Dashboard;
