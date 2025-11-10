"use client";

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
    Star,
    Building,
    Plus,
    Phone,
    Mail,
    MapPin,
    Users,
    Edit2,
    Trash2,
    ArrowUpDown,
    X,
} from "lucide-react";

/**
 * Beautiful themed Vendors page
 * - injects Poppins font
 * - glassmorphic cards, gradient page background
 * - polished buttons, improved spacing / typography
 */

/* Simple Modal with glass style */
const Modal = ({ open, onClose, children }: any) => {
    if (!open) return null;

    const blobStyle = {
        position: "absolute",
        width: 260,
        height: 260,
        borderRadius: "50%",
        filter: "blur(48px)",
        opacity: 0.16,
        pointerEvents: "none",
    } as const;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-md">
                <div style={{ ...blobStyle, left: -40, top: -40, background: "radial-gradient(circle at 30% 30%, #7c3aed, transparent 40%)" }} />
                <div style={{ ...blobStyle, right: -30, bottom: -40, background: "radial-gradient(circle at 70% 70%, #06b6d4, transparent 40%)", transform: "translate(10%, 10%)" }} />

                <div className="relative p-6 rounded-2xl bg-white/70 backdrop-blur-md border border-white/30 shadow-2xl">
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute top-4 right-4 p-1 rounded-md text-slate-600 hover:bg-slate-100"
                    >
                        <X className="h-5 w-5" />
                    </button>

                    {children}
                </div>
            </div>
        </div>
    );
};

const Vendors = () => {
    // state
    const [vendors, setVendors] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [sortField, setSortField] = useState("");
    const [sortOrder, setSortOrder] = useState("DESC");
    const [form, setForm] = useState<any>({
        id: null,
        name: "",
        category: "",
        rating: 0,
        contracts: 0,
        status: "Active",
        phone: "",
        email: "",
        location: "",
    });
    const [isEdit, setIsEdit] = useState(false);

    const API_BASE =
        "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/api/";

    // inject font once
    useEffect(() => {
        const id = "poppins-font";
        if (!document.getElementById(id)) {
            const link = document.createElement("link");
            link.id = id;
            link.rel = "stylesheet";
            link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap";
            document.head.appendChild(link);
        }
        // set body font -- use inline on root div below as well to ensure consistent rendering
    }, []);

    // Fetch vendors
    const fetchVendors = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.append("search", search);
            if (statusFilter) params.append("status", statusFilter);
            if (sortField) {
                params.append("sort", sortField);
                params.append("order", sortOrder);
            }

            const res = await fetch(`${API_BASE}get_vendors.php?${params.toString()}`);
            const data = await res.json();
            if (data.success) setVendors(data.vendors);
            else alert("Failed to fetch vendors: " + data.message);
        } catch (err) {
            console.error(err);
            alert("Error fetching vendors.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVendors();
    }, [sortField, sortOrder]);

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setForm((prev: any) => ({ ...prev, [name]: value }));
    };

    const openAddModal = () => {
        setForm({
            id: null,
            name: "",
            category: "",
            rating: 0,
            contracts: 0,
            status: "Active",
            phone: "",
            email: "",
            location: "",
        });
        setIsEdit(false);
        setModalOpen(true);
    };

    const openEditModal = (vendor: any) => {
        setForm(vendor);
        setIsEdit(true);
        setModalOpen(true);
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        try {
            const endpoint = isEdit ? "edit_vendor.php" : "add_vendor.php";
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    rating: parseFloat(form.rating),
                    contracts: parseInt(form.contracts),
                }),
            });
            const data = await res.json();
            if (data.success) {
                alert(isEdit ? "Vendor updated!" : "Vendor added!");
                fetchVendors();
                setModalOpen(false);
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
            alert("Error saving vendor.");
        }
    };

    const handleDelete = async (id: any) => {
        if (!confirm("Are you sure you want to delete this vendor?")) return;
        try {
            const res = await fetch(`${API_BASE}delete_vendor.php?id=${id}`);
            const data = await res.json();
            if (data.success) {
                alert("Vendor deleted!");
                fetchVendors();
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting vendor.");
        }
    };

    const toggleSort = (field: string) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "ASC" ? "DESC" : "ASC");
        } else {
            setSortField(field);
            setSortOrder("DESC");
        }
    };

    const iconWrapClass = "flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-100 to-sky-100 text-indigo-700";

    return (
        // root container with elegant gradient, decorative SVG, and Poppins font-family
        <div
            className="flex min-h-screen w-full"
            style={{
                background:
                    "radial-gradient(1000px 600px at 10% 10%, rgba(124,58,237,0.08), transparent 10%), radial-gradient(800px 500px at 90% 90%, rgba(6,182,212,0.06), transparent 10%), linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
                fontFamily: "'Poppins', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
            }}
        >
            <DashboardSidebar />
            <main className="flex-1 ml-64 p-10">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-4xl font-extrabold mb-1 text-slate-900">Vendor Management</h1>
                            <p className="text-slate-600 text-sm">Manage your supplier relationships with clarity and style.</p>
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <div className="hidden md:flex gap-3">
                                <Button
                                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-lg hover:opacity-95 transform active:translate-y-0.5"
                                    onClick={openAddModal}
                                >
                                    <Plus className="h-4 w-4" />
                                    Add Vendor
                                </Button>

                                <Button
                                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-white text-indigo-700 shadow-sm border border-white/30"
                                    onClick={() => fetchVendors()}
                                >
                                    Refresh
                                </Button>
                            </div>

                            <div className="md:hidden">
                                <Button
                                    className="p-2 rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-lg"
                                    onClick={openAddModal}
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col md:flex-row gap-3 items-center mb-8">
                        <input
                            type="text"
                            placeholder="Search name, category, location..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="flex-1 border border-transparent focus:border-sky-300 px-4 py-3 rounded-lg shadow-sm bg-white/80 placeholder-slate-400"
                        />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-44 border px-4 py-3 rounded-lg shadow-sm bg-white/80"
                        >
                            <option value="">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Pending">Pending</option>
                        </select>
                        <Button
                            onClick={fetchVendors}
                            className="px-5 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-lg"
                        >
                            Search
                        </Button>
                    </div>

                    {/* Vendor Cards (two per row) */}
                    {loading ? (
                        <p className="text-slate-700">Loading vendors...</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {vendors.map((vendor) => (
                                <Card
                                    key={vendor.id}
                                    className="relative overflow-hidden rounded-2xl shadow-xl transform hover:-translate-y-1 transition-all bg-white/60 backdrop-blur-md border border-white/20"
                                >
                                    {/* left accent */}
                                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-indigo-400 via-sky-400 to-emerald-400" />

                                    <CardHeader className="px-8 pt-6 pb-2">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-4 min-w-0">
                                                <div className={iconWrapClass}>
                                                    <Building className="h-5 w-5" />
                                                </div>

                                                <div className="min-w-0">
                                                    <CardTitle className="text-xl font-semibold text-slate-900 truncate">{vendor.name}</CardTitle>
                                                    <CardDescription className="text-sky-600 mt-1 truncate">{vendor.category}</CardDescription>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="rounded-full px-3 py-2 border border-white/30 bg-white/40"
                                                    onClick={() => openEditModal(vendor)}
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    className="rounded-full px-3 py-2"
                                                    onClick={() => handleDelete(vendor.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="px-8 pb-6">
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleSort('rating')}>
                                                    <div className="inline-flex items-center gap-2 bg-amber-50 px-3 py-1 rounded-full">
                                                        <Star className="h-4 w-4 text-amber-400" />
                                                        <span className="font-semibold text-slate-800">{vendor.rating}</span>
                                                    </div>
                                                    <ArrowUpDown className="h-4 w-4 text-slate-500" />
                                                </div>

                                                <div className="text-sm text-slate-500">{vendor.contracts} contracts</div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                <div className="flex items-center gap-2 text-sm text-slate-700">
                                                    <Phone className="h-4 w-4 text-amber-500" />
                                                    <span className="truncate">{vendor.phone || "—"}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-slate-700">
                                                    <Mail className="h-4 w-4 text-indigo-500" />
                                                    <span className="truncate">{vendor.email || "—"}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-slate-700">
                                                    <MapPin className="h-4 w-4 text-amber-400" />
                                                    <span className="truncate">{vendor.location || "—"}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between mt-3">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${vendor.status === "Active" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                                                    {vendor.status}
                                                </span>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="px-3 py-1 rounded-full bg-white/50"
                                                        onClick={() => alert(JSON.stringify(vendor, null, 2))}
                                                    >
                                                        View Profile
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* Add/Edit Vendor Modal */}
            <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
                <h2 className="text-2xl font-semibold mb-4 text-slate-900">{isEdit ? "Edit Vendor" : "Add New Vendor"}</h2>
                <form className="space-y-3" onSubmit={handleSubmit}>
                    <div className="flex items-center gap-3">
                        <div className={iconWrapClass}><Building className="h-5 w-5" /></div>
                        <input
                            type="text"
                            name="name"
                            placeholder="Vendor Name"
                            value={form.name}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-300"
                            required
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className={iconWrapClass}><Star className="h-5 w-5" /></div>
                        <input
                            type="text"
                            name="category"
                            placeholder="Category"
                            value={form.category}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-300"
                            required
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className={iconWrapClass}><Star className="h-5 w-5" /></div>
                        <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            name="rating"
                            placeholder="Rating"
                            value={form.rating}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-amber-300"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className={iconWrapClass}><Users className="h-5 w-5" /></div>
                        <input
                            type="number"
                            min="0"
                            name="contracts"
                            placeholder="Completed Contracts"
                            value={form.contracts}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-300"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className={iconWrapClass}><Phone className="h-5 w-5" /></div>
                        <input
                            type="text"
                            name="phone"
                            placeholder="Phone"
                            value={form.phone}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-amber-300"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className={iconWrapClass}><Mail className="h-5 w-5" /></div>
                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={form.email}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-300"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className={iconWrapClass}><MapPin className="h-5 w-5" /></div>
                        <input
                            type="text"
                            name="location"
                            placeholder="Location"
                            value={form.location}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-amber-300"
                        />
                    </div>

                    <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-300"
                    >
                        <option value="Active">Active</option>
                        <option value="Pending">Pending</option>
                    </select>

                    <Button
                        type="submit"
                        className="w-full rounded-lg bg-gradient-to-r from-indigo-600 to-sky-500 text-white font-semibold py-3 shadow-lg"
                    >
                        {isEdit ? "Update Vendor" : "Add Vendor"}
                    </Button>
                </form>
            </Modal>
        </div>
    );
};

export default Vendors;
