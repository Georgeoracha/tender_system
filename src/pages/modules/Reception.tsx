import { useState, useEffect } from "react";
import {
    Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    UserCircle, Clock, Download, Search, ChevronLeft, ChevronRight, Trash2, Printer,
    Users, CheckCircle, AlertTriangle, FileText, Loader2, RefreshCw
} from "lucide-react";
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import receptionBg from "./reception-bg.jpg";

interface Visitor {
    id: number;
    name: string;
    company: string;
    purpose: string;
    contact_number: string;
    time: string;
    status: string;
}

const Reception = () => {
    // visitors
    const [visitors, setVisitors] = useState<Visitor[]>([]);
    const [filteredVisitors, setFilteredVisitors] = useState<Visitor[]>([]);
    const [name, setName] = useState("");
    const [company, setCompany] = useState("");
    const [purpose, setPurpose] = useState("");
    const [contact, setContact] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const API_BASE =
        "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api";

    // fetch visitors — return all rows and normalize types
    const fetchVisitors = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`${API_BASE}/get_visitors.php`);
            const data = await res.json();
            if (Array.isArray(data)) {
                // normalize id to number and ensure defaults
                const normalized: Visitor[] = data.map((r: any) => ({
                    id: Number(r.id),
                    name: r.name ?? "",
                    company: r.company ?? "",
                    purpose: r.purpose ?? "",
                    contact_number: r.contact_number ?? "",
                    time: r.time ?? "",
                    status: r.status ?? "Ongoing",
                }));
                setVisitors(normalized);
                setFilteredVisitors(normalized);
            } else {
                console.error("API error:", data);
                setError(typeof data === "object" && data?.error ? data.error : "Unexpected API response");
                setVisitors([]);
                setFilteredVisitors([]);
            }
        } catch (err) {
            console.error("Failed to fetch visitors:", err);
            setError("Failed to fetch visitors. Check API and network.");
            setVisitors([]);
            setFilteredVisitors([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVisitors();
    }, []);

    // helpers
    const initials = (s: string) =>
        (s || "")
            .split(" ")
            .map((p) => p[0] ?? "")
            .join("")
            .slice(0, 2)
            .toUpperCase();

    // add visitor
    const handleCheckIn = async () => {
        if (!name.trim() || !purpose.trim()) {
            alert("Name and Purpose are required!");
            return;
        }
        try {
            const res = await fetch(`${API_BASE}/add_visitor.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, company, purpose, contact }),
            });
            const data = await res.json();
            if (data.success) {
                setName(""); setCompany(""); setPurpose(""); setContact("");
                fetchVisitors();
            } else {
                alert(data.error || "Failed to check in visitor");
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server");
        }
    };

    const handleStatusUpdate = async (id: number, status: string) => {
        try {
            const res = await fetch(`${API_BASE}/update_status.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status }),
            });
            const data = await res.json();
            if (data.success) fetchVisitors();
            else alert(data.error || "Failed to update status");
        } catch (err) {
            console.error(err);
            alert("Error connecting to server");
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to delete this visitor?")) return;
        try {
            const res = await fetch(`${API_BASE}/delete_visitor.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const data = await res.json();
            if (data.success) {
                fetchVisitors();
            } else alert(data.error || "Failed to delete visitor");
        } catch (err) {
            console.error(err);
            alert("Error connecting to server");
        }
    };

    // filtering (client-side). update to allow single-date filtering and show ALL visitors by default
    useEffect(() => {
        let filtered = visitors.slice();
        if (searchTerm) {
            const q = searchTerm.toLowerCase();
            filtered = filtered.filter((v) =>
                v.name.toLowerCase().includes(q) ||
                (v.company || "").toLowerCase().includes(q) ||
                v.purpose.toLowerCase().includes(q)
            );
        }
        if (startDate || endDate) {
            const start = startDate ? new Date(startDate).setHours(0,0,0,0) : -8640000000000000; // very small
            const end = endDate ? new Date(endDate).setHours(23,59,59,999) : 8640000000000000; // very large
            filtered = filtered.filter((v) => {
                const t = new Date(v.time).getTime();
                return t >= start && t <= end;
            });
        }
        setFilteredVisitors(filtered);
    }, [searchTerm, startDate, endDate, visitors]);

    // export excel
    const handleExportExcel = () => {
        const ws = XLSX.utils.json_to_sheet(filteredVisitors);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Visitors");
        const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(blob, `Visitor_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
    };

    // export pdf
    const handleExportPDF = () => {
        const doc = new jsPDF({ unit: "pt", format: "a4" });
        doc.setFontSize(18);
        doc.text("Visitor Report", 40, 50);
        (doc as any).autoTable({
            startY: 70,
            head: [["Name", "Company", "Purpose", "Contact", "Time", "Status"]],
            body: filteredVisitors.map((v) => [
                v.name, v.company, v.purpose, v.contact_number, v.time, v.status,
            ]),
            theme: "striped",
            styles: { fontSize: 10 },
        });
        doc.save(`Visitor_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
    };

    const handlePrint = () => {
        const printWindow = window.open("", "_blank");
        if (!printWindow) return;
        const html = `
      <html>
        <head>
          <title>Visitor Report</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial; padding: 20px; color: #0f172a; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #e6e9ef; padding: 8px; text-align: left; }
            th { background: #f1f5f9; }
            h1 { text-align: center; color: #0f172a; }
          </style>
        </head>
        <body>
          <h1>Visitor Report</h1>
          <table>
            <thead>
              <tr><th>Name</th><th>Company</th><th>Purpose</th><th>Contact</th><th>Time</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${filteredVisitors
                .map(
                    (v) =>
                        `<tr>
                      <td>${v.name}</td>
                      <td>${v.company}</td>
                      <td>${v.purpose}</td>
                      <td>${v.contact_number}</td>
                      <td>${v.time}</td>
                      <td>${v.status}</td>
                    </tr>`
                )
                .join("")}
            </tbody>
          </table>
          <script>window.print();</script>
        </body>
      </html>`;
        printWindow.document.write(html);
        printWindow.document.close();
    };

    // charts
    const statusTypes = ["Ongoing", "Closed", "Unresponsive", "On Hold"];
    const statusData = statusTypes.map((s) => ({ name: s, value: filteredVisitors.filter((v) => v.status === s).length }));
    const COLORS = ["#0ea5e9", "#10b981", "#fb923c", "#ef4444"];

    // background + font
    useEffect(() => {
        const id = "poppins-font";
        if (!document.getElementById(id)) {
            const link = document.createElement("link");
            link.id = id;
            link.rel = "stylesheet";
            link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap";
            document.head.appendChild(link);
        }
        document.documentElement.style.fontFamily = "'Poppins', system-ui, -apple-system, 'Segoe UI', Roboto, Arial";
        return () => { /* keep font */ };
    }, []);

    const bgStyle: React.CSSProperties = {
        minHeight: "100vh",
        backgroundImage: `linear-gradient(180deg, rgba(15,23,42,0.72), rgba(2,6,23,0.4)), url(${receptionBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
    };

    return (
        <div className="flex min-h-screen w-full bg-slate-50">
            <DashboardSidebar />
            <main className="flex-1 ml-64 p-8 relative" style={bgStyle}>
                <div className="max-w-7xl mx-auto relative z-20">
                    {/* Hero */}
                    <div className="rounded-2xl bg-gradient-to-r from-slate-900/70 via-indigo-800/60 to-sky-700/60 text-white p-6 mb-8 shadow-2xl backdrop-blur-md border border-white/10">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-4xl font-bold leading-tight drop-shadow-md">Welcome to Reception</h1>
                                <p className="text-slate-200 mt-1 max-w-xl">Quickly check-in visitors, manage statuses, and export polished reports.</p>
                                <div className="mt-4 flex flex-wrap gap-3">
                                    <div className="inline-flex items-center gap-2 bg-white/8 px-3 py-1 rounded-full text-sm">
                                        <Users className="h-4 w-4 text-white/90" /> <span className="font-semibold">{loading ? <Loader2 className="inline-block h-4 w-4 animate-spin" /> : visitors.length}</span> total visitors
                                    </div>
                                    <div className="inline-flex items-center gap-2 bg-white/8 px-3 py-1 rounded-full text-sm">
                                        <Clock className="h-4 w-4 text-white/90" /> Live check-ins
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button onClick={fetchVisitors} className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-white/10 text-white border border-white/20">
                                    <RefreshCw className="h-4 w-4" /> Refresh
                                </Button>
                                <Button onClick={handleExportExcel} className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-sky-500 text-white shadow-lg">
                                    <Download className="h-4 w-4" /> Export XLSX
                                </Button>
                                <Button onClick={handleExportPDF} className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-white/10 text-white border border-white/20">
                                    <FileText className="h-4 w-4" /> Export PDF
                                </Button>
                            </div>
                        </div>
                        {error && <div className="mt-3 text-sm text-rose-300 bg-rose-900/10 px-3 py-2 rounded">{error}</div>}
                    </div>

                    {/* summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        {statusData.map((s, i) => (
                            <Card key={s.name} className="p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/6">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-sm text-slate-200/90">{s.name}</h3>
                                        <p className="text-3xl font-bold text-white">{s.value}</p>
                                    </div>
                                    <div className="p-3 rounded-lg bg-white/8">
                                        {i === 0 && <CheckCircle className="h-6 w-6 text-sky-300" />}
                                        {i === 1 && <Users className="h-6 w-6 text-emerald-300" />}
                                        {i === 2 && <AlertTriangle className="h-6 w-6 text-orange-300" />}
                                        {i === 3 && <Clock className="h-6 w-6 text-red-300" />}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>

                    {/* filters */}
                    <Card className="mb-6 bg-white/90 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle>Search & Filter</CardTitle>
                            <CardDescription>Refine visitor list</CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-4 gap-4 items-end">
                            <div className="col-span-1 md:col-span-2">
                                <div className="relative">
                                    <Input placeholder="Search by name, company or purpose..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                </div>
                            </div>
                            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                        </CardContent>
                    </Card>

                    {/* charts */}
                    <div className="grid md:grid-cols-2 gap-6 mb-8">
                        <Card className="bg-white/90 backdrop-blur-sm">
                            <CardHeader><CardTitle>Status Distribution</CardTitle></CardHeader>
                            <CardContent style={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={90} label>
                                            {statusData.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card className="bg-white/90 backdrop-blur-sm">
                            <CardHeader><CardTitle>Overview</CardTitle></CardHeader>
                            <CardContent style={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={statusData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="value" fill="#06b6d4" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>

                    {/* check-in */}
                    <Card className="mb-8 bg-white/90 backdrop-blur-sm">
                        <CardHeader>
                            <CardTitle>Visitor Check-In</CardTitle>
                            <CardDescription>Register new visitors quickly</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input placeholder="Visitor Name" value={name} onChange={(e) => setName(e.target.value)} />
                                <Input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} />
                                <Input placeholder="Purpose of Visit" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
                                <Input placeholder="Contact Number" type="tel" value={contact} onChange={(e) => setContact(e.target.value)} />
                            </div>
                            <div className="mt-4 flex gap-3">
                                <Button onClick={handleCheckIn} className="inline-flex items-center gap-2 bg-gradient-to-r from-sky-500 to-emerald-400 text-white rounded-full px-5 py-2 shadow-lg">
                                    <UserCircle className="h-4 w-4" /> Check In
                                </Button>
                                <Button onClick={() => { setName(""); setCompany(""); setPurpose(""); setContact(""); }} variant="outline" className="rounded-full px-4 py-2">
                                    Reset
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* actions */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <Button className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white rounded-full px-4 py-2" onClick={handleExportExcel}>
                            <Download className="h-4 w-4" /> Download XLSX
                        </Button>
                        <Button className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full px-4 py-2" onClick={handleExportPDF}>
                            <Download className="h-4 w-4" /> Export PDF
                        </Button>
                        <Button className="inline-flex items-center gap-2 bg-white/10 text-white rounded-full px-4 py-2 border border-white/20" onClick={handlePrint}>
                            <Printer className="h-4 w-4" /> Print
                        </Button>
                    </div>

                    {/* visitor list (show ALL visitors) */}
                    <Card className="bg-white/90 backdrop-blur-sm">
                        <CardHeader><CardTitle>Visitor Log</CardTitle></CardHeader>
                        <CardContent>
                            {filteredVisitors.length === 0 ? (
                                <p className="text-center text-slate-600">No visitors found.</p>
                            ) : (
                                <div className="space-y-3">
                                    {filteredVisitors.map((visitor) => (
                                        <div key={visitor.id} className="flex items-center justify-between gap-4 p-4 bg-white rounded-lg shadow-sm">
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center font-semibold">
                                                    {initials(visitor.name)}
                                                </div>
                                                <div className="min-w-0">
                                                    <h4 className="font-semibold truncate">{visitor.name}</h4>
                                                    <p className="text-sm text-slate-500 truncate">{visitor.company} • {visitor.purpose}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <div className="text-sm text-slate-600 text-right">
                                                    <div className="font-medium">{new Date(visitor.time).toLocaleString()}</div>
                                                    <div className="text-xs text-slate-400">{visitor.contact_number}</div>
                                                </div>

                                                <div className="flex flex-col items-end gap-2">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${visitor.status === "Ongoing" ? "bg-sky-100 text-sky-700" : visitor.status === "Closed" ? "bg-emerald-100 text-emerald-700" : visitor.status === "Unresponsive" ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-700"}`}>
                                                        {visitor.status}
                                                    </span>

                                                    <div className="flex items-center gap-2">
                                                        <select value={visitor.status} onChange={(e) => handleStatusUpdate(visitor.id, e.target.value)} className="border rounded px-2 py-1 text-sm">
                                                            <option>Ongoing</option>
                                                            <option>Closed</option>
                                                            <option>Unresponsive</option>
                                                            <option>On Hold</option>
                                                        </select>

                                                        <Button size="icon" variant="destructive" onClick={() => handleDelete(visitor.id)}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* small style block to keep background responsive on mobile */}
                <style>{`
                    @media (max-width: 768px) {
                        main[style] { background-attachment: scroll !important; }
                    }
                `}</style>
            </main>
        </div>
    );
};

export default Reception;
