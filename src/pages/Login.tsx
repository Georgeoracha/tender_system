import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { Lock, Mail, ShieldCheck, User as UserIcon, Phone } from "lucide-react";
import amsolLogo from "./amsol.png";
import bgImage from "./team-bg.jpg"; // ✅ your professional team image

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    // Registration state
    const [showRegister, setShowRegister] = useState(false);
    const [regName, setRegName] = useState("");
    const [regEmail, setRegEmail] = useState("");
    const [regPassword, setRegPassword] = useState("");
    const [regPhone, setRegPhone] = useState("");
    const [regLoading, setRegLoading] = useState(false);

    // Replace only the handleLogin function in your existing Login.tsx with this safe parser.
    // It reads response as text, attempts to parse JSON, and surfaces any unexpected HTML/plain-text from server.
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/backend/login.php", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                body: JSON.stringify({ email, password })
            });

            // Read response as text to avoid JSON.parse errors when backend emits stray output
            const text = await res.text();

            let data: any = null;
            try {
                data = text ? JSON.parse(text) : null;
            } catch (parseErr) {
                // If server returned HTML or other noise, trim tags and show a useful message
                const stripped = text.replace(/<\/?[^>]+(>|$)/g, "").trim();
                console.error("Non-JSON response from login endpoint:", stripped || text);
                toast.error("Server error during login. Check backend logs.");
                return;
            }

            if (!res.ok) {
                toast.error(data?.message || "Login failed");
                return;
            }

            if (data?.success) {
                toast.success("Login successful!");
                localStorage.setItem("user", JSON.stringify(data.user));
                navigate("/dashboard");
            } else {
                if (data.message === "Account Inactive,Contact Admin" || data.message === "Account not active. Contact admin.") {
                    toast.error("Account inactive. Contact administrator.");
                } else {
                    toast.error(data.message || "Login failed");
                }
            }
        } catch (error) {
            console.error("Network/login error:", error);
            toast.error("Login failed. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setRegLoading(true);

        try {
            const res = await fetch("http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/backend/register.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: regName,
                    email: regEmail,
                    password: regPassword,
                    phone: regPhone,
                }),
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message || "Registration successful. Await admin approval.");
                // Clear registration form
                setRegName("");
                setRegEmail("");
                setRegPassword("");
                setRegPhone("");
                setShowRegister(false);
            } else {
                toast.error(data.message || "Registration failed");
            }
        } catch (err) {
            console.error(err);
            toast.error("Registration failed. Please try again later.");
        } finally {
            setRegLoading(false);
        }
    };

    return (
        <div
            className="relative min-h-screen flex items-center justify-center bg-cover bg-center text-white"
            style={{
                backgroundImage: `url(${bgImage})`,
            }}
        >
            {/* 🔳 Dark Overlay to enhance readability */}
            <div className="absolute inset-0 bg-black/60"></div>

            {/* 💎 Glass Login Card */}
            <Card className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-sm border border-white/20 shadow-2xl rounded-3xl text-white">
                <CardHeader className="text-center space-y-4">
                    {/* 🌟 Logo with subtle glow */}
                    <div className="flex justify-center mb-2">
                        <div className="relative">
                            <div className="absolute -inset-2 bg-gradient-to-tr from-sky-400 to-amber-400 blur-md opacity-25 animate-pulse"></div>
                            <img
                                src={amsolLogo}
                                alt="AMSOL Logo"
                                className="relative h-20 w-20 object-contain mx-auto animate-float"
                            />
                        </div>
                    </div>

                    <CardTitle className="text-3xl font-extrabold bg-gradient-to-r from-sky-400 via-amber-300 to-white bg-clip-text text-transparent">
                        AMSOL Tender Portal
                    </CardTitle>
                    <CardDescription className="text-gray-200 text-base">
                        Sign in to access your tender management suite
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="relative">
                            <Mail className="absolute left-3 top-3.5 text-sky-400/80" size={20} />
                            <Input
                                id="email"
                                type="email"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="pl-10 bg-black/60 text-white placeholder-gray-400 border-gray-600 focus:ring-amber-400 focus:border-amber-400 rounded-xl"
                            />
                        </div>

                        <div className="relative">
                            <Lock className="absolute left-3 top-3.5 text-amber-400/80" size={20} />
                            <Input
                                id="password"
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="pl-10 bg-black/60 text-white placeholder-gray-400 border-gray-600 focus:ring-sky-400 focus:border-sky-400 rounded-xl"
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-gradient-to-r from-sky-500 to-amber-500 hover:from-amber-400 hover:to-sky-400 text-white font-semibold transition-all duration-500 rounded-xl shadow-lg shadow-sky-400/30"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </Button>
                    </form>

                    <div className="mt-4 flex items-center justify-between">
                        <a
                            href="/forgot-password"
                            className="text-sm font-medium text-sky-400 hover:text-amber-400 hover:underline transition-all duration-300"
                        >
                            Forgot Password?
                        </a>

                        <button
                            onClick={() => setShowRegister((s) => !s)}
                            className="text-sm font-medium text-amber-300 hover:text-white underline-offset-2 hover:underline transition-colors"
                            aria-expanded={showRegister}
                            aria-controls="register-section"
                            type="button"
                        >
                            {showRegister ? "Hide Registration" : "Register as new user"}
                        </button>
                    </div>

                    {/* Registration Section */}
                    {showRegister && (
                        <div id="register-section" className="mt-6 bg-white/6 rounded-xl p-4 border border-white/10">
                            <form onSubmit={handleRegister} className="space-y-4">
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-3.5 text-amber-300/90" size={18} />
                                    <Input
                                        id="regName"
                                        type="text"
                                        placeholder="Full name"
                                        value={regName}
                                        onChange={(e) => setRegName(e.target.value)}
                                        required
                                        className="pl-10 bg-black/60 text-white placeholder-gray-400 border-gray-600 focus:ring-amber-400 focus:border-amber-400 rounded-xl"
                                    />
                                </div>

                                <div className="relative">
                                    <Mail className="absolute left-3 top-3.5 text-sky-400/80" size={18} />
                                    <Input
                                        id="regEmail"
                                        type="email"
                                        placeholder="Email address"
                                        value={regEmail}
                                        onChange={(e) => setRegEmail(e.target.value)}
                                        required
                                        className="pl-10 bg-black/60 text-white placeholder-gray-400 border-gray-600 focus:ring-sky-400 focus:border-sky-400 rounded-xl"
                                    />
                                </div>

                                <div className="relative">
                                    <Lock className="absolute left-3 top-3.5 text-amber-400/80" size={18} />
                                    <Input
                                        id="regPassword"
                                        type="password"
                                        placeholder="Password"
                                        value={regPassword}
                                        onChange={(e) => setRegPassword(e.target.value)}
                                        required
                                        minLength={8}
                                        className="pl-10 bg-black/60 text-white placeholder-gray-400 border-gray-600 focus:ring-amber-400 focus:border-amber-400 rounded-xl"
                                    />
                                </div>

                                <div className="relative">
                                    <Phone className="absolute left-3 top-3.5 text-sky-400/80" size={18} />
                                    <Input
                                        id="regPhone"
                                        type="tel"
                                        placeholder="Phone (optional)"
                                        value={regPhone}
                                        onChange={(e) => setRegPhone(e.target.value)}
                                        className="pl-10 bg-black/60 text-white placeholder-gray-400 border-gray-600 focus:ring-sky-400 focus:border-sky-400 rounded-xl"
                                    />
                                </div>

                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        className="bg-gradient-to-r from-emerald-500 to-sky-500 text-white rounded-xl px-6 py-2 shadow"
                                        disabled={regLoading}
                                    >
                                        {regLoading ? "Submitting..." : "Register"}
                                    </Button>
                                </div>

                                <p className="text-xs text-gray-300">
                                    After registration your account will be created with status <strong>pending</strong>. An admin must approve your account before you can log in.
                                </p>
                            </form>
                        </div>
                    )}

                    <div className="mt-6 flex items-center justify-center gap-3 text-gray-300 text-sm">
                        <ShieldCheck className="w-4 h-4 text-sky-400" /> <span>Secured by AMSOL Cloud</span>
                    </div>
                </CardContent>
            </Card>

            {/* 🌀 Floating Animation for Logo */}
            <style>
                {`
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0px); }
          }
          .animate-float {
            animation: float 4s ease-in-out infinite;
          }
        `}
            </style>
        </div>
    );
};

export default Login;
