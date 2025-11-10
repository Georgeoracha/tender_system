import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import {
  FileText, Plus, Calendar, DollarSign, Loader2, X, Edit2, Trash2,
  User, Mail, Paperclip, Briefcase
} from "lucide-react";

const API_URL = "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api/tenders_api.php";
const SEND_APPLICATION_API = "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api/send_application.php";

interface Tender {
    id?: string;
    title: string;
    category: string;
    budget: string;
    deadline: string;
    status: string;
    team_members?: string;
    prequalifications?: string;
}

interface Application {
    name: string;
    email: string;
    message: string;
    vendorCategory?: string;
    vendorStatus?: string;
    pastContracts?: string;
    applicationId?: string;
    status?: string;
    tender_id?: number | null;
    clientEmail?: string;
    subject?: string;
    cc?: string;
}

const Tenders = () => {
    // typography & theme injection (Poppins)
    useEffect(() => {
        const id = "poppins-font";
        if (!document.getElementById(id)) {
            const link = document.createElement("link");
            link.id = id;
            link.rel = "stylesheet";
            link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap";
            document.head.appendChild(link);
        }
    }, []);

    const [tenders, setTenders] = useState<Tender[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [applyModalOpen, setApplyModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<Tender>({
        title: "",
        category: "",
        budget: "",
        deadline: "",
        status: "Open",
    });
    const [teamMembers, setTeamMembers] = useState<string[]>([""]);
    const [prequalifications, setPrequalifications] = useState<string[]>([""]);
    const [applicationForm, setApplicationForm] = useState<Application>({ name: "", email: "", message: "" });
    const [appTeamMembers, setAppTeamMembers] = useState<string[]>([""]);
    const [appFiles, setAppFiles] = useState<any>({});
    const [currentTenderId, setCurrentTenderId] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [sortField, setSortField] = useState<"deadline" | "budget" | "">("");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

    // glass + decorative styles used for apply modal
    const glassStyle: React.CSSProperties = {
        position: "relative",
        overflow: "hidden",
        background: 'linear-gradient(180deg, rgba(255,255,255,0.75), rgba(245,247,255,0.6))',
        backdropFilter: 'blur(10px) saturate(120%)',
        WebkitBackdropFilter: 'blur(10px) saturate(120%)',
        boxShadow: '0 20px 40px rgba(2,6,23,0.25)',
        border: '1px solid rgba(99,102,241,0.08)',
        borderRadius: 16,
    };

    const iconWrapClass = "flex items-center gap-3 bg-white/8 rounded px-3 py-2 border border-white/8";

    // decorative background SVGs are rendered in root container below
    const fetchTenders = async () => {
        setLoading(true);
        try {
            const res = await fetch(API_URL);
            const data = await res.json();
            setTenders(data);
        } catch (error) {
            console.error(error);
            setTenders([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTenders(); }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleTeamChange = (idx: number, value: string) => {
        const copy = [...teamMembers]; copy[idx] = value; setTeamMembers(copy);
    };
    const addTeamMember = () => setTeamMembers([...teamMembers, ""]);
    const removeTeamMember = (idx: number) => setTeamMembers(teamMembers.filter((_, i) => i !== idx));

    const handlePrequalChange = (idx: number, value: string) => {
        const copy = [...prequalifications]; copy[idx] = value; setPrequalifications(copy);
    };
    const addPrequal = () => setPrequalifications([...prequalifications, ""]);
    const removePrequal = (idx: number) => setPrequalifications(prequalifications.filter((_, i) => i !== idx));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const method = editingId ? "PUT" : "POST";
            const body = editingId ? { ...form, id: editingId, team: teamMembers, prequalifications } : { ...form, team: teamMembers, prequalifications };
            await fetch(API_URL, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            setForm({ title: "", category: "", budget: "", deadline: "", status: "Open" });
            setTeamMembers([""]);
            setPrequalifications([""]);
            setEditingId(null);
            setModalOpen(false);
            fetchTenders();
        } catch (error) { console.error(error); }
    };

    const handleEdit = (tender: Tender & { id: string }) => {
        setForm({ title: tender.title, category: tender.category, budget: tender.budget, deadline: tender.deadline, status: tender.status });
        setTeamMembers(tender.team_members ? tender.team_members.split(",") : [""]);
        setPrequalifications(tender.prequalifications ? tender.prequalifications.split(",") : [""]);
        setEditingId(Number(tender.id));
        setModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this tender?")) return;
        try {
            await fetch(API_URL, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            fetchTenders();
        } catch (error) { console.error(error); }
    };

    const handleApplyClick = (tenderId: number) => {
        setCurrentTenderId(tenderId);
        setApplicationForm({ name: "", email: "", message: "", clientEmail: "", subject: "", cc: "" });
        setAppTeamMembers([""]);
        setAppFiles({});
        setApplyModalOpen(true);
    };

    const handleApplicationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setApplicationForm(prev => ({ ...prev, [name]: value }));
    };

    const handleAppTeamChange = (idx: number, value: string) => {
        const copy = [...appTeamMembers]; copy[idx] = value; setAppTeamMembers(copy);
    };
    const addAppTeamMember = () => setAppTeamMembers([...appTeamMembers, ""]);
    const removeAppTeamMember = (idx: number) => setAppTeamMembers(appTeamMembers.filter((_, i) => i !== idx));

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, key: string, multiple = false) => {
        if (!e.target.files) return;
        if (multiple) setAppFiles(prev => ({ ...prev, [key]: Array.from(e.target.files) }));
        else setAppFiles(prev => ({ ...prev, [key]: e.target.files ? e.target.files[0] : null }));
    };

    const submitApplication = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!applicationForm.name || !applicationForm.email) { alert("Name and email are required."); return; }
        if (!applicationForm.clientEmail) { alert("Client (company) email is required."); return; }
        if (!applicationForm.subject) { alert("Email subject is required."); return; }
        if (!currentTenderId) { alert("No tender selected."); return; }
        if (!appFiles.technical || !appFiles.financial || !appFiles.registration || !appFiles.tax || !appFiles.references || (Array.isArray(appFiles.references) && appFiles.references.length === 0)) {
            alert("Please upload all required documents."); return;
        }

        try {
            const applicationId = `APP-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
            const formData = new FormData();
            formData.append("action", "apply");
            formData.append("application_id", applicationId);
            formData.append("name", applicationForm.name);
            formData.append("email", applicationForm.email);
            formData.append("message", applicationForm.message || "");
            formData.append("vendorCategory", applicationForm.vendorCategory || "");
            formData.append("vendorStatus", applicationForm.vendorStatus || "");
            formData.append("pastContracts", applicationForm.pastContracts || "");
            formData.append("tender_id", String(currentTenderId));
            formData.append("status", "Under Review");
            formData.append("clientEmail", applicationForm.clientEmail || "");
            formData.append("subject", applicationForm.subject || "");
            formData.append("cc", applicationForm.cc || "");
            appTeamMembers.forEach((m, i) => formData.append(`team_members[${i}]`, m));
            if (appFiles.technical instanceof File) formData.append("technicalProposal", appFiles.technical, appFiles.technical.name);
            if (appFiles.financial instanceof File) formData.append("financialProposal", appFiles.financial, appFiles.financial.name);
            if (appFiles.registration instanceof File) formData.append("registrationCertificate", appFiles.registration, appFiles.registration.name);
            if (appFiles.tax instanceof File) formData.append("taxCompliance", appFiles.tax, appFiles.tax.name);
            if (Array.isArray(appFiles.references)) appFiles.references.forEach((f: File, idx: number) => formData.append(`references[${idx}]`, f, f.name));
            const res = await fetch(SEND_APPLICATION_API, { method: "POST", body: formData });
            const result = await res.json();
            if (result.success) { alert("Application submitted and emailed to the client successfully."); setApplyModalOpen(false); }
            else alert(result.error || "Failed to submit application.");
        } catch (error) { console.error(error); alert("Error submitting application."); }
    };

    const formatKES = (amount: string | number) => {
        const num = typeof amount === "string" ? parseFloat(amount.replace(/[^0-9.-]+/g, "")) : amount;
        return new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES" }).format(num);
    };

    const filteredTenders = tenders.filter(tender =>
        tender.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (statusFilter ? tender.status === statusFilter : true) &&
        (categoryFilter ? tender.category === categoryFilter : true)
    );

    const sortedTenders = [...filteredTenders].sort((a, b) => {
        if (!sortField) return 0;
        if (sortField === "deadline") {
            const dateA = new Date(a.deadline).getTime();
            const dateB = new Date(b.deadline).getTime();
            return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
        }
        if (sortField === "budget") {
            const budgetA = parseFloat(a.budget);
            const budgetB = parseFloat(b.budget);
            return sortOrder === "asc" ? budgetA - budgetB : budgetB - budgetA;
        }
        return 0;
    });

    return (
        <div
            className="flex min-h-screen w-full"
            style={{
                fontFamily: "'Poppins', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
                background:
                    "radial-gradient(800px 400px at 8% 12%, rgba(99,102,241,0.06), transparent 10%)," +
                    "radial-gradient(700px 350px at 92% 88%, rgba(6,182,212,0.05), transparent 10%)," +
                    "linear-gradient(180deg, #fbfdff 0%, #eef6ff 100%)"
            }}
        >
            <DashboardSidebar />
            <main className="flex-1 ml-64 pt-20 p-8">
                <div className="max-w-7xl mx-auto">
                    {/* HERO */}
                    <div className="rounded-2xl p-6 mb-6 relative overflow-hidden bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-400 text-white shadow-2xl">
                        <svg className="absolute -right-24 -top-16 w-72 opacity-20 pointer-events-none" viewBox="0 0 600 600"><circle cx="300" cy="300" r="200" fill="white" /></svg>
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-4xl font-bold leading-tight">Tender Management</h1>
                                <p className="mt-1 text-white/90">Create, manage and review tenders — modern UI, clear actions and friendly controls.</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button onClick={() => setModalOpen(true)} className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-white text-indigo-700 shadow hover:scale-[0.995]">
                                    <Plus className="h-4 w-4" /> {editingId ? "Edit Tender" : "Create Tender"}
                                </Button>
                                <Button onClick={() => fetchTenders()} className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-white/20 text-white border border-white/30 hover:opacity-95">
                                    Refresh
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* CONTROLS */}
                    <div className="flex flex-wrap items-center gap-3 mb-6">
                        <input type="text" placeholder="Search by title..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="flex-1 min-w-[180px] border p-3 rounded-lg shadow-sm bg-white/80" />
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border p-3 rounded-lg bg-white/80">
                            <option value="">All Status</option>
                            <option value="Open">Open</option>
                            <option value="Submitted">Submitted</option>
                            <option value="Pending">Pending</option>
                            <option value="Awarded">Awarded</option>
                        </select>
                        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="border p-3 rounded-lg bg-white/80">
                            <option value="">All Categories</option>
                            {Array.from(new Set(tenders.map(t => t.category))).map((cat, idx) => <option key={idx} value={cat}>{cat}</option>)}
                        </select>
                        <span className="font-medium">Sort By:</span>
                        <select value={sortField} onChange={e => setSortField(e.target.value as "deadline" | "budget" | "")} className="border p-3 rounded-lg bg-white/80">
                            <option value="">None</option>
                            <option value="deadline">Deadline</option>
                            <option value="budget">Budget</option>
                        </select>
                        {sortField && <Button size="sm" onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}>{sortOrder === "asc" ? "Asc" : "Desc"}</Button>}
                        <Button variant="outline" size="sm" onClick={() => { setSearchTerm(""); setStatusFilter(""); setCategoryFilter(""); }}>Reset</Button>
                    </div>

                    {/* TENDER LIST */}
                    {loading ? (
                        <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-indigo-600" /></div>
                    ) : sortedTenders.length === 0 ? (
                        <div className="text-center text-indigo-600 py-20">
                            <FileText className="mx-auto h-12 w-12 opacity-60 mb-4" />
                            <p>No tenders found.</p>
                        </div>
                    ) : (
                        <div className="grid gap-6">
                            {sortedTenders.map((tender, idx) => {
                                const isExpired = new Date(tender.deadline) < new Date();
                                const team = tender.team_members ? tender.team_members.split(",") : [];
                                const prequals = tender.prequalifications ? tender.prequalifications.split(",") : [];

                                return (
                                    <Card key={idx} className="hover:shadow-2xl transition-shadow bg-white/70 border border-sky-100 rounded-2xl overflow-hidden">
                                        <CardHeader className="flex justify-between items-start px-6 py-4">
                                            <div className="min-w-0">
                                                <CardTitle className="text-2xl font-semibold text-slate-900 truncate">{tender.title}</CardTitle>
                                                <CardDescription className="text-sm text-slate-600 mt-1 truncate">{tender.id} • {tender.category}</CardDescription>
                                            </div>

                                            <div className="flex flex-col items-end gap-2">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${isExpired ? "bg-red-100 text-red-600" : tender.status === "Open" ? "bg-sky-100 text-sky-700" : "bg-slate-800/10 text-slate-900"}`}>
                                                    {tender.status}{isExpired ? " (Expired)" : ""}
                                                </span>
                                                <div className="flex gap-2">
                                                    <Button size="sm" variant="outline" onClick={() => handleEdit(tender as Tender & { id: string })} className="text-slate-800 border-slate-200"><Edit2 className="h-4 w-4 mr-1" />Edit</Button>
                                                    <Button size="sm" variant="destructive" onClick={() => handleDelete(tender.id!)} className="bg-red-600 hover:bg-red-700"><Trash2 className="h-4 w-4 mr-1" />Delete</Button>
                                                </div>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="px-6 pb-6">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div className="flex items-center gap-2 text-slate-700"><DollarSign className="h-4 w-4 text-amber-500" /><span>Budget: <strong>{formatKES(tender.budget)}</strong></span></div>
                                                <div className="flex items-center gap-2 text-slate-700"><Calendar className="h-4 w-4 text-sky-500" /><span>Deadline: <strong>{tender.deadline}</strong></span></div>
                                                <div className="text-sm text-slate-600">{team.length > 0 ? `${team.length} team member(s)` : "No team specified"}</div>
                                            </div>

                                            {team.length > 0 && <div className="mt-4"><h4 className="font-semibold text-slate-800">Tender Team</h4><ul className="list-disc list-inside text-slate-600">{team.map((m, i) => <li key={i}>{m}</li>)}</ul></div>}
                                            {prequals.length > 0 && <div className="mt-3"><h4 className="font-semibold text-slate-800">Prequalifications</h4><ul className="list-disc list-inside text-slate-600">{prequals.map((p, i) => <li key={i}>{p}</li>)}</ul></div>}

                                            <div className="flex gap-3 mt-4">
                                                <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => handleApplyClick(Number(tender.id))}><Mail className="h-4 w-4 mr-1" />Apply</Button>
                                                <Button size="sm" variant="outline" onClick={() => alert(`Share: ${tender.title}`)}>Share</Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}

                    {/* CREATE / EDIT MODAL */}
                    {modalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <div className="absolute inset-0 bg-black/40" onClick={() => { setModalOpen(false); setEditingId(null); }} />
                            <div className="relative w-full max-w-lg">
                                <div className="p-6 rounded-2xl bg-white shadow-2xl border border-slate-100">
                                    <button onClick={() => { setModalOpen(false); setEditingId(null); }} className="absolute top-4 right-4"><X className="h-5 w-5 text-slate-500" /></button>
                                    <h2 className="text-xl font-semibold mb-4 text-slate-900">{editingId ? "Edit Tender" : "Create New Tender"}</h2>
                                    <form onSubmit={handleSubmit} className="grid gap-3">
                                        <input name="title" value={form.title} onChange={handleChange} placeholder="Title" className="border p-3 rounded text-slate-900" required />
                                        <input name="category" value={form.category} onChange={handleChange} placeholder="Category" className="border p-3 rounded text-slate-900" required />
                                        <input name="budget" type="number" value={form.budget} onChange={handleChange} placeholder="Budget" className="border p-3 rounded text-slate-900" required />
                                        <input name="deadline" type="date" value={form.deadline} onChange={handleChange} className="border p-3 rounded text-slate-900" required />
                                        <select name="status" value={form.status} onChange={handleChange} className="border p-3 rounded text-slate-900">
                                            <option>Open</option>
                                            <option>Submitted</option>
                                            <option>Pending</option>
                                            <option>Awarded</option>
                                        </select>

                                        <div>
                                            <label className="font-semibold text-slate-800">Tender Team</label>
                                            {teamMembers.map((member, idx) => (
                                                <div key={idx} className="flex gap-2 mb-2">
                                                    <input type="text" value={member} onChange={(e) => handleTeamChange(idx, e.target.value)} className="border p-2 rounded flex-1" />
                                                    <Button type="button" variant="destructive" onClick={() => removeTeamMember(idx)}>Remove</Button>
                                                </div>
                                            ))}
                                            <Button type="button" onClick={addTeamMember}>Add Team Member</Button>
                                        </div>

                                        <div>
                                            <label className="font-semibold text-slate-800">Prequalifications</label>
                                            {prequalifications.map((pq, idx) => (
                                                <div key={idx} className="flex gap-2 mb-2">
                                                    <input type="text" value={pq} onChange={(e) => handlePrequalChange(idx, e.target.value)} className="border p-2 rounded flex-1" />
                                                    <Button type="button" variant="destructive" onClick={() => removePrequal(idx)}>Remove</Button>
                                                </div>
                                            ))}
                                            <Button type="button" onClick={addPrequal}>Add Prequalification</Button>
                                        </div>

                                        <div className="flex justify-end">
                                            <button type="submit" className="bg-sky-600 hover:bg-sky-700 text-white py-2 px-4 rounded">{editingId ? "Update Tender" : "Create Tender"}</button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* APPLY MODAL */}
                    {applyModalOpen && (
                        <div className="fixed inset-0 bg-black/40 flex justify-center items-start z-50 overflow-auto p-6">
                            <div style={glassStyle} className="p-6 w-full max-w-2xl relative mt-10">
                                <button onClick={() => setApplyModalOpen(false)} className="absolute top-4 right-4"><X className="h-5 w-5 text-slate-500" /></button>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="rounded-full bg-white/10 p-3">
                                        <FileText className="h-6 w-6 text-sky-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold text-slate-900">Tender Application</h2>
                                        <p className="text-sm text-slate-600">Fill required fields and upload documents. A unique application ID will be created.</p>
                                    </div>
                                </div>

                                <form onSubmit={submitApplication} className="grid gap-4">
                                    <div className="grid grid-cols-1 gap-3">
                                        <label className="font-semibold text-slate-800">Applicant Information</label>
                                        <div className="flex gap-3">
                                            <div className={iconWrapClass}><User className="h-5 w-5 text-sky-500" /></div>
                                            <input name="name" value={applicationForm.name} onChange={handleApplicationChange} placeholder="Your Name" className="flex-1 border p-2 rounded" required />
                                        </div>
                                        <div className="flex gap-3">
                                            <div className={iconWrapClass}><Mail className="h-5 w-5 text-sky-500" /></div>
                                            <input name="email" value={applicationForm.email} onChange={handleApplicationChange} placeholder="Email" type="email" className="flex-1 border p-2 rounded" required />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="font-semibold text-slate-800">Email to Client</label>
                                        <div className="flex gap-3">
                                            <div className={iconWrapClass}><Mail className="h-5 w-5 text-sky-500" /></div>
                                            <input name="clientEmail" value={applicationForm.clientEmail || ""} onChange={handleApplicationChange} placeholder="Client email" type="email" className="flex-1 border p-2 rounded" required />
                                        </div>
                                        <div className="flex gap-3 mt-2">
                                            <div className={iconWrapClass}><Paperclip className="h-5 w-5 text-sky-500" /></div>
                                            <input name="subject" value={applicationForm.subject || ""} onChange={handleApplicationChange} placeholder="Email subject" className="flex-1 border p-2 rounded" required />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="font-semibold text-slate-800">Required Documents</label>
                                        <div className="grid gap-2 mt-2">
                                            <label className="text-sm flex items-center gap-2"><FileText className="h-4 w-4 text-sky-500" /> Technical Proposal</label>
                                            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => handleFileChange(e, "technical")} className="border p-2 rounded w-full" required />
                                            <label className="text-sm flex items-center gap-2 mt-2"><FileText className="h-4 w-4 text-sky-500" /> Financial Proposal</label>
                                            <input type="file" accept=".pdf,.xls,.xlsx,.doc,.docx" onChange={(e) => handleFileChange(e, "financial")} className="border p-2 rounded w-full" required />
                                            <label className="text-sm flex items-center gap-2 mt-2"><Briefcase className="h-4 w-4 text-sky-500" /> Registration Certificate</label>
                                            <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => handleFileChange(e, "registration")} className="border p-2 rounded w-full" required />
                                            <label className="text-sm flex items-center gap-2 mt-2"><FileText className="h-4 w-4 text-sky-500" /> Tax Compliance</label>
                                            <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => handleFileChange(e, "tax")} className="border p-2 rounded w-full" required />
                                            <label className="text-sm flex items-center gap-2 mt-2"><Paperclip className="h-4 w-4 text-sky-500" /> References (multiple)</label>
                                            <input type="file" accept=".pdf,.doc,.docx,.jpg,.png" multiple onChange={(e) => handleFileChange(e, "references", true)} className="border p-2 rounded w-full" required />
                                        </div>
                                    </div>

                                    <textarea name="message" value={applicationForm.message} onChange={handleApplicationChange} placeholder="Additional message" className="border p-2 rounded w-full" />

                                    <div className="flex gap-3 justify-end">
                                        <button type="submit" className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-4 rounded flex items-center gap-2"><Mail className="h-4 w-4" /> Send Application</button>
                                        <Button variant="outline" onClick={() => setApplyModalOpen(false)}>Cancel</Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
};

export default Tenders;
