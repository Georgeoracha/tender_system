import { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import {
    ClipboardCheck,
    TrendingUp,
    PlusCircle,
    Trash2,
    Edit3,
    Save,
    X,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface EvaluationData {
    id: number;
    tender: string;
    vendor: string;
    technical: number;
    financial: number;
    compliance: number;
    overall: number;
}

const Evaluation = () => {
    const [evaluations, setEvaluations] = useState<EvaluationData[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        tender: "",
        vendor: "",
        technical: "",
        financial: "",
        compliance: "",
    });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [message, setMessage] = useState("");

    const API_BASE = "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/backend";

    // Fetch all evaluations
    const fetchEvaluations = () => {
        setLoading(true);
        fetch(`${API_BASE}/get_evaluations.php`)
            .then((res) => res.json())
            .then((data) => {
                if (data.success) setEvaluations(data.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    };

    useEffect(() => {
        fetchEvaluations();
    }, []);

    // Handle input changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Add new evaluation
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("Submitting...");

        fetch(`${API_BASE}/add_evaluation.php`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
        })
            .then((res) => res.json())
            .then((data) => {
                setMessage(data.message);
                if (data.success) {
                    setFormData({
                        tender: "",
                        vendor: "",
                        technical: "",
                        financial: "",
                        compliance: "",
                    });
                    fetchEvaluations();
                }
            })
            .catch(() => setMessage("Error adding evaluation."));
    };

    // Delete evaluation
    const handleDelete = (id: number) => {
        if (!window.confirm("Are you sure you want to delete this evaluation?")) return;

        fetch(`${API_BASE}/delete_evaluation.php`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
        })
            .then((res) => res.json())
            .then((data) => {
                setMessage(data.message);
                if (data.success) fetchEvaluations();
            })
            .catch(() => setMessage("Error deleting evaluation."));
    };

    // Start editing
    const handleEdit = (evaluation: EvaluationData) => {
        setEditingId(evaluation.id);
        setFormData({
            tender: evaluation.tender,
            vendor: evaluation.vendor,
            technical: evaluation.technical.toString(),
            financial: evaluation.financial.toString(),
            compliance: evaluation.compliance.toString(),
        });
    };

    // Cancel editing
    const cancelEdit = () => {
        setEditingId(null);
        setFormData({
            tender: "",
            vendor: "",
            technical: "",
            financial: "",
            compliance: "",
        });
    };

    // Save edited evaluation
    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingId) return;

        fetch(`${API_BASE}/update_evaluation.php`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: editingId, ...formData }),
        })
            .then((res) => res.json())
            .then((data) => {
                setMessage(data.message);
                if (data.success) {
                    cancelEdit();
                    fetchEvaluations();
                }
            })
            .catch(() => setMessage("Error updating evaluation."));
    };

    return (
        <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-900 via-indigo-900 to-emerald-900">
            <DashboardSidebar />

            <main className="flex-1 ml-64 p-8">
                {/* Global decorative background + subtle noise for depth */}
                <div className="relative max-w-7xl mx-auto">
                    <style>{`
                        .hero-bg {
                            background-image:
                                radial-gradient( circle at 10% 10%, rgba(99,102,241,0.16), transparent 8%),
                                radial-gradient( circle at 90% 90%, rgba(16,185,129,0.10), transparent 12%),
                                linear-gradient(135deg, rgba(14,165,233,0.06), rgba(168,85,247,0.04));
                            filter: saturate(1.05);
                        }
                        .glass-card {
                            background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02));
                            border: 1px solid rgba(255,255,255,0.06);
                            box-shadow: 0 10px 30px rgba(2,6,23,0.6), 0 1px 0 rgba(255,255,255,0.02) inset;
                            backdrop-filter: blur(6px) saturate(1.1);
                        }
                        .accent-pill {
                            background: linear-gradient(135deg, rgba(99,102,241,0.18), rgba(168,85,247,0.14));
                            box-shadow: 0 6px 18px rgba(99,102,241,0.12);
                        }
                        .neon-border {
                            position: relative;
                        }
                        .neon-border::before {
                            content: '';
                            position: absolute;
                            inset: -1px;
                            border-radius: 12px;
                            background: linear-gradient(90deg, rgba(99,102,241,0.18), rgba(56,189,248,0.08), rgba(16,185,129,0.12));
                            filter: blur(8px);
                            z-index: -1;
                            opacity: 0.9;
                        }
                        @keyframes floatY {
                            0% { transform: translateY(0px); }
                            50% { transform: translateY(-12px); }
                            100% { transform: translateY(0px); }
                        }
                    `}</style>

                    <div className="hero-bg rounded-2xl p-6 mb-8 overflow-hidden relative">
                        <div
                            className="absolute -z-10 rounded-full opacity-40"
                            style={{
                                width: 420,
                                height: 420,
                                right: -120,
                                top: -80,
                                background:
                                    "radial-gradient(circle at 30% 30%, rgba(99,102,241,0.28), transparent 30%), radial-gradient(circle at 70% 70%, rgba(16,185,129,0.18), transparent 30%)",
                                animation: "floatY 10s ease-in-out infinite",
                                filter: "blur(40px)",
                            }}
                        />
                        <div className="flex items-start justify-between">
                            <div>
                                <h1 className="text-4xl font-extrabold text-white drop-shadow-lg">
                                    Bid Evaluation
                                </h1>
                                <p className="mt-1 text-slate-200/80 max-w-xl">
                                    Manage vendor evaluations — add, edit or remove entries. Scores update
                                    evaluations and overall results automatically.
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="secondary"
                                    onClick={fetchEvaluations}
                                    className="flex items-center gap-2"
                                >
                                    <TrendingUp className="h-4 w-4" />
                                    Refresh
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Form + list columns */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Form card */}
                        <Card className="glass-card neon-border rounded-2xl p-0 col-span-1 lg:col-span-1">
                            <CardHeader className="px-6 pt-6">
                                <CardTitle className="flex items-center gap-3 text-white">
                                    <span className="inline-flex p-2 rounded-lg accent-pill">
                                        {editingId ? <Edit3 className="h-5 w-5 text-white" /> : <PlusCircle className="h-5 w-5 text-white" />}
                                    </span>
                                    {editingId ? "Edit Evaluation" : "Add New Evaluation"}
                                </CardTitle>
                                <CardDescription className="text-slate-200/70 px-1">
                                    {editingId ? "Update the selected entry" : "Fill the form and submit to save a new evaluation"}
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="px-6 pb-6">
                                <form
                                    onSubmit={editingId ? handleUpdate : handleSubmit}
                                    className="grid grid-cols-1 gap-4"
                                >
                                    <input
                                        type="text"
                                        name="tender"
                                        placeholder="Tender Name"
                                        value={formData.tender}
                                        onChange={handleChange}
                                        className="bg-white/5 border border-white/6 text-white placeholder:text-slate-300 rounded-md px-3 py-2 outline-none"
                                        required
                                    />
                                    <input
                                        type="text"
                                        name="vendor"
                                        placeholder="Vendor Name"
                                        value={formData.vendor}
                                        onChange={handleChange}
                                        className="bg-white/5 border border-white/6 text-white placeholder:text-slate-300 rounded-md px-3 py-2 outline-none"
                                        required
                                    />
                                    <div className="grid grid-cols-3 gap-3">
                                        <input
                                            type="number"
                                            name="technical"
                                            placeholder="Technical"
                                            value={formData.technical}
                                            onChange={handleChange}
                                            className="bg-white/5 border border-white/6 text-white placeholder:text-slate-300 rounded-md px-3 py-2 outline-none"
                                            required
                                        />
                                        <input
                                            type="number"
                                            name="financial"
                                            placeholder="Financial"
                                            value={formData.financial}
                                            onChange={handleChange}
                                            className="bg-white/5 border border-white/6 text-white placeholder:text-slate-300 rounded-md px-3 py-2 outline-none"
                                            required
                                        />
                                        <input
                                            type="number"
                                            name="compliance"
                                            placeholder="Compliance"
                                            value={formData.compliance}
                                            onChange={handleChange}
                                            className="bg-white/5 border border-white/6 text-white placeholder:text-slate-300 rounded-md px-3 py-2 outline-none"
                                            required
                                        />
                                    </div>

                                    <div className="flex gap-3">
                                        <Button type="submit" className="flex-1">
                                            {editingId ? (
                                                <>
                                                    <Save className="h-4 w-4 mr-2" /> Save
                                                </>
                                            ) : (
                                                "Submit Evaluation"
                                            )}
                                        </Button>
                                        {editingId && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={cancelEdit}
                                                className="flex-1"
                                            >
                                                <X className="h-4 w-4 mr-2" /> Cancel
                                            </Button>
                                        )}
                                    </div>
                                </form>

                                {message && <p className="mt-3 text-sm text-slate-200/80">{message}</p>}
                            </CardContent>
                        </Card>

                        {/* Evaluations list (spans 2 columns on large screens) */}
                        <div className="lg:col-span-2 space-y-4">
                            {loading ? (
                                <p className="text-slate-200">Loading evaluations...</p>
                            ) : (
                                evaluations.map((evaluation) => (
                                    <Card
                                        key={evaluation.id}
                                        className="glass-card neon-border rounded-2xl p-0 overflow-hidden"
                                    >
                                        <CardHeader className="px-6 py-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 rounded-lg accent-pill">
                                                        <ClipboardCheck className="h-5 w-5 text-white" />
                                                    </div>
                                                    <div>
                                                        <CardTitle className="text-white">{evaluation.vendor}</CardTitle>
                                                        <CardDescription className="text-slate-200/70">
                                                            {evaluation.tender}
                                                        </CardDescription>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleEdit(evaluation)}
                                                    >
                                                        <Edit3 className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() => handleDelete(evaluation.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="px-6 pb-6">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                                <div className="col-span-2 space-y-4">
                                                    {["technical", "financial", "compliance"].map((key) => (
                                                        <div key={key}>
                                                            <div className="flex justify-between mb-2">
                                                                <span className="text-sm font-medium capitalize text-slate-200">
                                                                    {key} Score
                                                                </span>
                                                                <span className="text-sm font-bold text-white">
                                                                    {evaluation[key as keyof EvaluationData]}%
                                                                </span>
                                                            </div>
                                                            <Progress
                                                                value={evaluation[key as keyof EvaluationData] as number}
                                                                className="h-2 rounded-full"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-slate-200/80">Overall</p>
                                                    <p className="text-2xl font-bold text-white">{evaluation.overall}%</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Evaluation;
