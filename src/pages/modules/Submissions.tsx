import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { FileStack, Download, Eye, PlusCircle, Trash2, Search, X } from "lucide-react";

interface Submission {
    id: string;
    tender: string;
    vendor: string;
    amount: string;
    date: string;
    status: string;
    file_path: string;
}

const Submissions = () => {
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        tender: "",
        vendor: "",
        amount: "",
        status: "Under Review",
        file: null as File | null,
    });

    const [query, setQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState<"All" | "Under Review" | "Approved" | "Rejected">("All");
    const [loading, setLoading] = useState(false);

    const backendUrl = "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/backend/submissions";

    // Fetch submissions
    const fetchSubmissions = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${backendUrl}/get_submissions.php`);
            const data = await res.json();
            setSubmissions(data);
        } catch (err) {
            console.error("Error fetching submissions:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubmissions();
    }, []);

    // Add new submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const form = new FormData();
        form.append("tender", formData.tender);
        form.append("vendor", formData.vendor);
        form.append("amount", formData.amount);
        form.append("status", formData.status);
        if (formData.file) form.append("file", formData.file);

        try {
            const res = await fetch(`${backendUrl}/add_submission.php`, {
                method: "POST",
                body: form,
            });
            const text = await res.text();
            alert(text);
            setShowForm(false);
            setFormData({ tender: "", vendor: "", amount: "", status: "Under Review", file: null });
            fetchSubmissions();
        } catch (err) {
            console.error("Error adding submission:", err);
            alert("Failed to add submission.");
        }
    };

    // Delete submission
    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this submission?")) return;
        const form = new FormData();
        form.append("submission_id", id);

        try {
            const res = await fetch(`${backendUrl}/delete_submission.php`, {
                method: "POST",
                body: form,
            });
            const text = await res.text();
            alert(text);
            fetchSubmissions();
        } catch (err) {
            console.error("Error deleting submission:", err);
            alert("Failed to delete submission.");
        }
    };

    const statusClasses = (status: string) =>
        status === "Under Review"
            ? "bg-amber-50 text-amber-700 ring-amber-200"
            : status === "Approved"
                ? "bg-green-50 text-green-700 ring-green-200"
                : "bg-red-50 text-red-700 ring-red-200";

    const formatAmount = (amt: string) => {
        const n = Number(amt);
        if (isNaN(n)) return amt;
        return n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 });
    };

    const initials = (name: string) =>
        name
            .split(" ")
            .map((n) => n[0] ?? "")
            .join("")
            .slice(0, 2)
            .toUpperCase();

    const filteredSubmissions = useMemo(() => {
        const q = query.trim().toLowerCase();
        return submissions
            .filter((s) => (filterStatus === "All" ? true : s.status === filterStatus))
            .filter((s) => {
                if (!q) return true;
                return (
                    s.tender.toLowerCase().includes(q) ||
                    s.vendor.toLowerCase().includes(q) ||
                    s.id.toLowerCase().includes(q)
                );
            })
            .sort((a, b) => Number(new Date(b.date)) - Number(new Date(a.date)));
    }, [submissions, query, filterStatus]);

    const counts = useMemo(() => {
        const all = submissions.length;
        const under = submissions.filter((s) => s.status === "Under Review").length;
        const approved = submissions.filter((s) => s.status === "Approved").length;
        const rejected = submissions.filter((s) => s.status === "Rejected").length;
        return { all, under, approved, rejected };
    }, [submissions]);

    return (
        <div className="flex min-h-screen w-full bg-gradient-to-b from-slate-50 to-sky-50">
            <DashboardSidebar />
            <main className="flex-1 ml-64 p-8 relative overflow-hidden">
                {/* Decorative background shapes */}
                <svg className="absolute -right-40 -top-20 w-96 opacity-30 pointer-events-none" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="g1" x1="0" x2="1">
                            <stop offset="0%" stopColor="#7c3aed" />
                            <stop offset="100%" stopColor="#06b6d4" />
                        </linearGradient>
                    </defs>
                    <g transform="translate(300,300)">
                        <circle r="200" fill="url(#g1)" />
                    </g>
                </svg>

                <svg className="absolute -left-40 -bottom-40 w-96 opacity-20 pointer-events-none" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="g2" x1="0" x2="1">
                            <stop offset="0%" stopColor="#fb7185" />
                            <stop offset="100%" stopColor="#f59e0b" />
                        </linearGradient>
                    </defs>
                    <g transform="translate(300,300)">
                        <rect x="-180" y="-180" width="360" height="360" rx="80" fill="url(#g2)" />
                    </g>
                </svg>

                <div className="max-w-7xl mx-auto relative z-10">
                    {/* Hero */}
                    <div className="rounded-2xl bg-gradient-to-r from-indigo-700 via-violet-600 to-sky-500 text-white p-6 shadow-2xl mb-8 overflow-hidden relative">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">Tender Submissions</h1>
                                <p className="mt-1 text-indigo-100 max-w-xl">
                                    Beautifully organized vendor submissions — modern visuals with clear actions.
                                </p>
                                <div className="mt-4 flex flex-wrap gap-3">
                                    <div className="bg-white/10 px-3 py-1 rounded-full text-sm">Total: <span className="font-semibold ml-2">{counts.all}</span></div>
                                    <div className="bg-white/10 px-3 py-1 rounded-full text-sm">Under Review: <span className="font-semibold ml-2">{counts.under}</span></div>
                                    <div className="bg-white/10 px-3 py-1 rounded-full text-sm">Approved: <span className="font-semibold ml-2">{counts.approved}</span></div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="hidden md:flex">
                                    <Button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-white text-indigo-700 hover:opacity-95 shadow">
                                        <PlusCircle className="h-5 w-5" /> New Submission
                                    </Button>
                                </div>
                                <div className="md:hidden">
                                    <Button onClick={() => setShowForm(true)} className="p-2 bg-white text-indigo-700">
                                        <PlusCircle className="h-5 w-5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-3 w-full md:w-1/2">
                            <div className="flex items-center bg-white ring-1 ring-slate-100 rounded-2xl px-3 py-2 shadow-sm w-full">
                                <Search className="h-4 w-4 text-slate-400 mr-2" />
                                <input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search tender, vendor, or ID"
                                    className="w-full outline-none text-sm bg-transparent"
                                />
                                {query && (
                                    <button onClick={() => setQuery("")} className="ml-2 text-slate-400">
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as any)}
                                className="bg-white ring-1 ring-slate-100 rounded-2xl px-3 py-2 text-sm shadow-sm"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Under Review">Under Review</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="hidden md:block">
                                <Button onClick={() => fetchSubmissions()} className="bg-white text-slate-700 shadow-sm">
                                    Refresh
                                </Button>
                            </div>
                            <div className="block md:hidden">
                                <Button onClick={() => fetchSubmissions()} className="p-2 bg-white text-slate-700">⟳</Button>
                            </div>
                        </div>
                    </div>

                    {/* Grid */}
                    <section>
                        {loading ? (
                            <div className="text-center py-10 text-slate-500">Loading submissions…</div>
                        ) : filteredSubmissions.length === 0 ? (
                            <div className="bg-white rounded-xl p-8 text-center text-slate-600 shadow-sm">
                                No submissions found. Try adjusting your search or add a new submission.
                            </div>
                        ) : (
                            // Force two cards per row on all breakpoints >= sm
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-6">
                                {filteredSubmissions.map((submission) => (
                                    <Card
                                        key={submission.id}
                                        className="relative overflow-hidden rounded-2xl border border-white/20 shadow-xl transform transition hover:-translate-y-1 hover:scale-[1.01] pl-8 min-h-[150px]"
                                    >
                                        {/* left accent gradient bar */}
                                        <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-indigo-400 via-sky-400 to-emerald-400 transform-gpu" />

                                        <div className="relative">
                                            <CardHeader className="pt-4 pb-2 px-8">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-white/60 to-white/10 ring-1 ring-white/20 text-indigo-600 flex-shrink-0">
                                                            <FileStack className="h-6 w-6" />
                                                        </div>
                                                        <div className="min-w-0 overflow-hidden">
                                                            <CardTitle className="text-base font-semibold truncate">{submission.tender}</CardTitle>
                                                            <p className="text-sm text-slate-500 mt-1 truncate">
                                                                <span className="inline-flex items-center gap-2">
                                                                    <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold flex-shrink-0">
                                                                        {initials(submission.vendor)}
                                                                    </span>
                                                                    <span className="truncate">{submission.vendor}</span>
                                                                </span>
                                                                <span className="ml-2 font-mono text-xs text-slate-400 truncate">{submission.id}</span>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className={`px-3 py-1 rounded-full text-xs font-medium ring-1 flex-shrink-0 ${statusClasses(submission.status)}`}>
                                                        {submission.status}
                                                    </div>
                                                </div>
                                            </CardHeader>

                                            <CardContent className="px-8 pb-6">
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                                    <div className="min-w-0">
                                                        <p className="text-sm text-slate-500">Bid Amount</p>
                                                        <p className="text-lg font-semibold text-slate-900 truncate">{formatAmount(submission.amount)}</p>
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="text-sm text-slate-500">Submitted</p>
                                                        <p className="text-sm font-medium truncate">{new Date(submission.date).toLocaleString()}</p>
                                                    </div>

                                                    <div className="flex gap-2 mt-3 sm:mt-0 flex-shrink-0 flex-wrap justify-end">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => window.open(submission.file_path, "_blank")}
                                                            className="flex items-center bg-white/50 whitespace-nowrap"
                                                        >
                                                            <Eye className="h-4 w-4 mr-2" />
                                                            Review
                                                        </Button>

                                                        <a
                                                            href={submission.file_path}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            download
                                                            className="inline-flex"
                                                        >
                                                            <Button variant="outline" size="sm" className="flex items-center bg-white/50 whitespace-nowrap">
                                                                <Download className="h-4 w-4 mr-2" />
                                                                Download
                                                            </Button>
                                                        </a>

                                                        <Button variant="destructive" size="sm" onClick={() => handleDelete(submission.id)} className="flex items-center whitespace-nowrap">
                                                            <Trash2 className="h-4 w-4 mr-2" />
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>

            {/* Modal form */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowForm(false)} />
                    <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold">New Submission</h2>
                            <button type="button" onClick={() => setShowForm(false)} className="text-slate-500">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm text-slate-600 block mb-1">Tender Title</label>
                                <input
                                    type="text"
                                    placeholder="Tender Title"
                                    className="border rounded p-2 w-full"
                                    required
                                    value={formData.tender}
                                    onChange={(e) => setFormData({ ...formData, tender: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-sm text-slate-600 block mb-1">Vendor Name</label>
                                <input
                                    type="text"
                                    placeholder="Vendor Name"
                                    className="border rounded p-2 w-full"
                                    required
                                    value={formData.vendor}
                                    onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-sm text-slate-600 block mb-1">Amount (USD)</label>
                                <input
                                    type="number"
                                    placeholder="Amount"
                                    className="border rounded p-2 w-full"
                                    required
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-sm text-slate-600 block mb-1">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="border rounded p-2 w-full"
                                >
                                    <option>Under Review</option>
                                    <option>Approved</option>
                                    <option>Rejected</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                            <div>
                                <label className="text-sm text-slate-600 block mb-1">Attachment</label>
                                <input
                                    type="file"
                                    className="border rounded p-2 w-full"
                                    required
                                    onChange={(e) => setFormData({ ...formData, file: e.target.files?.[0] || null })}
                                />
                                {formData.file && <p className="text-xs mt-1 text-slate-500">{formData.file.name}</p>}
                            </div>

                            <div className="flex gap-3 justify-end">
                                <Button type="submit">Submit</Button>
                                <Button variant="outline" onClick={() => setShowForm(false)}>
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Submissions;
