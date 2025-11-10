import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import {
    BarChart3,
    FileText,
    DollarSign,
    TrendingUp,
    XCircle,
    Trash2,
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";

interface QuickStat {
    id: number;
    label: string;
    value: string;
    trend: string;
}

interface Report {
    id: number;
    title: string;
    description: string;
    type: string;
    report_date: string;
}

interface NewReport {
    title: string;
    description: string;
    type: string;
    report_date: string;
}

interface AddReportResponse {
    success: boolean;
    report?: Report;
    message?: string;
}

const formatKES = (value: string | number): string => {
    if (typeof value === "number") return `KSh ${value.toLocaleString()}`;
    if (value.startsWith("$"))
        return `KSh ${parseFloat(value.replace("$", "")).toLocaleString()}`;
    return value;
};

const iconMap: Record<string, React.ElementType> = {
    "Total Tenders": FileText,
    "Total Spent": DollarSign,
    "Avg Response Rate": TrendingUp,
};

const Reports: React.FC = () => {
    const [quickStats, setQuickStats] = useState<QuickStat[]>([]);
    const [reports, setReports] = useState<Report[]>([]);
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [showAddModal, setShowAddModal] = useState<boolean>(false);
    const [newReport, setNewReport] = useState<NewReport>({
        title: "",
        description: "",
        type: "",
        report_date: "",
    });

    useEffect(() => {
        const fetchQuickStats = async () => {
            const res = await fetch(
                "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api/getQuickStats.php"
            );
            const data = await res.json();
            setQuickStats(data);
        };
        const fetchReports = async () => {
            const res = await fetch(
                "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api/getReports.php"
            );
            const data = await res.json();
            setReports(data);
        };
        fetchQuickStats();
        fetchReports();
    }, []);

    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setNewReport({ ...newReport, [e.target.name]: e.target.value });
    };

    const handleAddReport = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData();
        Object.entries(newReport).forEach(([key, value]) =>
            formData.append(key, value)
        );

        const res = await fetch(
            "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api/addReport.php",
            {
                method: "POST",
                body: formData,
            }
        );
        const data: AddReportResponse = await res.json();

        if (data.success && data.report) {
            setReports([...reports, data.report]);
            setShowAddModal(false);
            setNewReport({ title: "", description: "", type: "", report_date: "" });
            toast.success("Report added successfully!");
        } else {
            toast.error(data.message || "Failed to add report");
        }
    };

    const handleDeleteReport = async (id: number) => {
        if (!window.confirm("Are you sure you want to delete this report?")) return;
        try {
            const res = await fetch(
                "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api/deleteReport.php",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id }),
                }
            );
            const data = await res.json();
            if (data.success) {
                setReports(reports.filter((r) => r.id !== id));
                toast.success("Report deleted successfully!");
            } else {
                toast.error(data.message || "Delete failed");
            }
        } catch (err) {
            toast.error("Network error while deleting report");
        }
    };

    return (
        <div className="flex min-h-screen w-full bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100">
            <DashboardSidebar />

            <main className="flex-1 ml-64 p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-10 flex justify-between items-center">
                        <div>
                            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-transparent bg-clip-text">
                                Reports & Analytics
                            </h1>
                            <p className="text-gray-500 mt-1">
                                Track performance and generate insights
                            </p>
                        </div>
                        <Button
                            onClick={() => setShowAddModal(true)}
                            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:opacity-90 transition-all rounded-lg shadow-md"
                        >
                            + New Report
                        </Button>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-12">
                        {quickStats.map((stat) => {
                            const isPositive = stat.trend.startsWith("+");
                            const StatIcon = iconMap[stat.label] || FileText;
                            return (
                                <motion.div key={stat.id} whileHover={{ scale: 1.03 }}>
                                    <Card
                                        className="bg-gradient-to-br from-blue-200 via-purple-100 to-pink-200 shadow-xl border border-gray-100 rounded-2xl backdrop-blur-md"
                                        style={{
                                            background: "linear-gradient(135deg, #dbeafe 0%, #f3e8ff 50%, #fbcfe8 100%)",
                                            boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.15)",
                                            border: "1px solid rgba(255,255,255,0.18)",
                                        }}
                                    >
                                        <CardContent className="pt-6 relative">
                                            <div className="flex items-center justify-between mb-2">
                                                <StatIcon className="h-5 w-5 text-blue-600" />
                                                <span
                                                    className={`text-sm font-medium ${isPositive ? "text-green-500" : "text-red-500"}`}
                                                >
                                                    {stat.trend}
                                                </span>
                                            </div>
                                            <p className="text-3xl font-bold text-gray-800">
                                                {formatKES(stat.value)}
                                            </p>
                                            <p className="text-sm text-gray-500">{stat.label}</p>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Reports List */}
                    <div className="grid gap-6">
                        {reports.map((report) => (
                            <motion.div key={report.id} whileHover={{ scale: 1.01 }}>
                                <Card
                                    className="transition-all border border-gray-200 rounded-2xl shadow-lg"
                                    style={{
                                        background: "linear-gradient(120deg, #e0e7ff 0%, #f3e8ff 100%)",
                                        boxShadow: "0 4px 24px 0 rgba(99, 102, 241, 0.10)",
                                        border: "1px solid rgba(99,102,241,0.08)",
                                    }}
                                >
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="bg-gradient-to-br from-blue-100 to-purple-100 p-3 rounded-lg shadow">
                                                    <BarChart3 className="h-6 w-6 text-blue-600" />
                                                </div>
                                                <div>
                                                    <CardTitle className="text-xl">
                                                        {report.title}
                                                    </CardTitle>
                                                    <CardDescription className="text-base mt-1 text-gray-600">
                                                        {report.description}
                                                    </CardDescription>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-blue-500 text-blue-600 hover:bg-blue-50"
                                                    onClick={() => setSelectedReport(report)}
                                                >
                                                    View
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-red-500 text-red-600 hover:bg-red-50"
                                                    onClick={() => handleDeleteReport(report.id)}
                                                >
                                                    <Trash2 className="w-4 h-4 mr-1" />
                                                    Delete
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap items-center gap-6">
                                            <div>
                                                <p className="text-sm text-gray-500">Type</p>
                                                <p className="font-medium text-gray-800">
                                                    {report.type}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Date</p>
                                                <p className="font-medium text-gray-800">
                                                    {report.report_date}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </main>

            {/* 🟣 View Report Modal */}
            <AnimatePresence>
                {selectedReport && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl p-8 shadow-2xl max-w-lg w-full relative"
                        >
                            <button
                                className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                                onClick={() => setSelectedReport(null)}
                            >
                                <XCircle className="w-6 h-6" />
                            </button>
                            <h2 className="text-2xl font-bold mb-4 text-gray-800">
                                {selectedReport.title}
                            </h2>
                            <p className="mb-4 text-gray-600">{selectedReport.description}</p>
                            <div className="w-full h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={[
                                            { name: "Week 1", submissions: 10 },
                                            { name: "Week 2", submissions: 15 },
                                            { name: "Week 3", submissions: 7 },
                                            { name: "Week 4", submissions: 20 },
                                        ]}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="submissions" fill="#6366f1" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 🟢 Add Report Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 100, opacity: 0 }}
                            className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 p-[2px] rounded-3xl shadow-2xl w-full max-w-md"
                        >
                            <div className="bg-white rounded-3xl p-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                                    Add New Report
                                </h2>
                                <form className="space-y-4" onSubmit={handleAddReport}>
                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="Title"
                                        value={newReport.title}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                                    />
                                    <textarea
                                        name="description"
                                        placeholder="Description"
                                        value={newReport.description}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                                    />
                                    <input
                                        type="text"
                                        name="type"
                                        placeholder="Type"
                                        value={newReport.type}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                                    />
                                    <input
                                        type="date"
                                        name="report_date"
                                        value={newReport.report_date}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                                    />
                                    <div className="flex justify-end gap-3 mt-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="text-gray-700 border-gray-300 hover:bg-gray-100"
                                            onClick={() => setShowAddModal(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90 transition-all"
                                        >
                                            Add Report
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Reports;
