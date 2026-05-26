"use client";

import { useEffect, useState } from "react";
import { Trash2, UserPlus, Shield, User, Wrench, Loader2, Search, Edit2, X, Camera, ChevronLeft, ChevronRight, CheckCircle2, Ban } from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { roleBadgeClasses, statusBadgeClasses } from "@/lib/status-colors";

interface UserRecord {
  id: string;
  displayId: string | null;
  name: string | null;
  email: string;
  role: string;
  status: string;
  specialty: string | null;
  image: string | null;
  emailVerified: string | null;
  companyId: string | null;
  baseFacilityId: string | null;
  company?: { id: string; name: string } | null;
  baseFacility?: { id: string; name: string; companyId: string } | null;
  _count?: {
    vehicleJobs: number;
  };
  vehicleJobs?: { id: string; jobId: string; status: string }[];
}

interface CompanyOption {
  id: string;
  name: string;
}

interface FacilityOption {
  id: string;
  companyId: string;
  name: string;
  company?: { id: string; name: string };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [facilities, setFacilities] = useState<FacilityOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // New User Form State
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "CLIENT" });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Edit User State
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    image: "",
    status: "",
    specialty: "",
    companyId: "",
    baseFacilityId: "",
    displayId: "",
  });

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch {
      // silently handle fetch errors
    }
    setIsLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [usersRes, companiesRes, facilitiesRes] = await Promise.all([
          fetch("/api/admin/users"),
          fetch("/api/admin/companies"),
          fetch("/api/admin/facilities"),
        ]);
        if (usersRes.ok && !cancelled) {
          const data = await usersRes.json();
          setUsers(data);
        }
        if (companiesRes.ok && !cancelled) setCompanies(await companiesRes.json());
        if (facilitiesRes.ok && !cancelled) setFacilities(await facilitiesRes.json());
      } catch {
        // silently handle fetch errors
      }
      if (!cancelled) setIsLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchUsers();
      toast.success("User deleted successfully");
    } else {
      toast.error("Failed to delete user");
    }
    setDeleteTarget(null);
  };
  
  const handleApproveUser = async (id: string) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "APPROVED" })
    });
    if (res.ok) {
      fetchUsers();
      toast.success("User approved successfully");
    } else {
      toast.error("Failed to approve user");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      setShowForm(false);
      setFormData({ name: "", email: "", password: "", role: "CLIENT" });
      fetchUsers();
      toast.success("User created successfully");
    } else {
      toast.error("Failed to create user (Email likely exists)");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editingUser.id, ...editFormData })
    });

    if (res.ok) {
      setEditingUser(null);
      fetchUsers();
      toast.success("User updated successfully");
    } else {
      const err = await res.json().catch(() => null);
      toast.error(err?.error || "Failed to update user");
    }
  };

  const openEditModal = (user: UserRecord) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "CLIENT",
      status: user.status || "PENDING",
      specialty: user.specialty || "",
      image: user.image || "",
      companyId: user.companyId || "",
      baseFacilityId: user.baseFacilityId || "",
      displayId: user.displayId || "",
      password: "" // Keep empty unless resetting
    });
  };

  const availableFacilities = facilities.filter(
    (facility) => !editFormData.companyId || facility.companyId === editFormData.companyId
  );

  // Filter Logic
  const filteredUsers = users.filter((user) =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.displayId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Users</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage platform users and their roles.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input
              type="text"
              placeholder="Search by name, email, role, or ID..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            variant={showForm ? "secondary" : "default"}
            className="rounded-xl shadow-sm"
          >
            {showForm ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            {showForm ? "Cancel" : "Add User"}
          </Button>
        </div>
      </div>

      {/* CREATE USER FORM */}
      {showForm && (
        <Card className="shadow-xl animate-in slide-in-from-top-4 duration-300">
          <CardHeader>
            <CardTitle className="font-bold text-lg flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" />
              Create New Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end">
              <div className="lg:col-span-1">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Full Name</Label>
                <Input required className="h-10 rounded-xl" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="John Doe" />
              </div>
              <div className="lg:col-span-1">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Email Address</Label>
                <Input required type="email" className="h-10 rounded-xl" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="john@example.com" />
              </div>
              <div className="lg:col-span-1">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Password</Label>
                <Input required type="password" className="h-10 rounded-xl" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="••••••••" />
              </div>
              <div className="lg:col-span-1">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Role</Label>
                <select className="w-full h-10 px-4 bg-background border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                  <option value="CLIENT">Client</option>
                  <option value="TECHNICIAN">Technician</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <Button type="submit" className="w-full h-10 rounded-xl shadow-lg shadow-primary/20">
                Create User
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* USERS TABLE */}
      <Card className="overflow-hidden">
        {/* Desktop View */}
        <div className="hidden md:block">
          <Table className="min-w-[950px]">
            <TableHeader>
              <TableRow className="border-b border-border/50 bg-muted/30 hover:bg-muted/30">
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">User ID</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Name</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Email</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Role</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Company / Base</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Account Status</TableHead>
                <TableHead className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} className="p-16 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary opacity-50" /></TableCell></TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="p-16 text-center text-muted-foreground font-medium italic">No matches found for &quot;{searchTerm}&quot;</TableCell></TableRow>
              ) : (
                <TooltipProvider delayDuration={200}>
                  {paginatedUsers.map(user => (
                    <TableRow key={user.id} className="group hover:bg-muted/30">
                      <TableCell className="p-5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-muted/50 border border-border/50 text-foreground">
                          {user.displayId || "—"}
                        </span>
                      </TableCell>
                      <TableCell className="p-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
                            {user.name ? user.name[0].toUpperCase() : "U"}
                          </div>
                          <span className="font-bold text-foreground text-sm">{user.name || "No Name Provided"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="p-5">
                        <span className="text-sm font-medium text-muted-foreground">{user.email}</span>
                      </TableCell>
                      <TableCell className="p-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border ${roleBadgeClasses(user.role)}`}>
                          {user.role === 'ADMIN' && <Shield className="w-3 h-3" />}
                          {user.role === 'TECHNICIAN' && <Wrench className="w-3 h-3" />}
                          {user.role === 'CLIENT' && <User className="w-3 h-3" />}
                          {user.role}
                        </span>
                      </TableCell>
                      <TableCell className="p-5">
                        <div className="max-w-52 space-y-1">
                          <p className="truncate text-sm font-bold text-foreground">{user.company?.name || "Unassigned"}</p>
                          <p className="truncate text-xs font-medium text-muted-foreground">
                            {user.baseFacility?.name || (user.role === "TECHNICIAN" ? "No base facility" : "No facility base")}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="p-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border ${statusBadgeClasses(user.status)}`}>
                          {user.status === "PENDING" && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                          {user.status === "APPROVED" && <CheckCircle2 className="w-3 h-3" />}
                          {user.status === "SUSPENDED" && <Ban className="w-3 h-3" />}
                          {user.status}
                        </span>
                      </TableCell>
                      <TableCell className="p-5">
                        <div className="flex justify-end gap-1.5">
                          {user.status === "PENDING" && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleApproveUser(user.id)}
                                  className="rounded-xl text-green-600 hover:bg-green-50"
                                  aria-label={`Approve ${user.name}`}
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Approve Account</TooltipContent>
                            </Tooltip>
                          )}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditModal(user)}
                                className="rounded-xl hover:text-primary hover:bg-primary/10"
                                aria-label={`Edit user ${user.name}`}
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Edit user</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteTarget(user.id)}
                                className="rounded-xl hover:text-destructive hover:bg-destructive/10"
                                aria-label={`Delete user ${user.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Delete user</TooltipContent>
                          </Tooltip>
                          <ConfirmModal
                            isOpen={deleteTarget === user.id}
                            title="Verify Deletion"
                            message={`This will permanently remove ${user.name} from the platform. Access will be revoked immediately.`}
                            variant="danger"
                            confirmText="Confirm Delete"
                            onConfirm={() => handleDelete(user.id)}
                            onCancel={() => setDeleteTarget(null)}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TooltipProvider>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden p-4 space-y-4">
          {isLoading ? (
            <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary opacity-50" /></div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground text-sm italic">No matches found for &quot;{searchTerm}&quot;</div>
          ) : (
            paginatedUsers.map(user => (
              <div key={user.id} className="p-4 rounded-2xl bg-muted/20 border border-border/50 relative overflow-hidden">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm border border-primary/20">
                      {user.name ? user.name[0].toUpperCase() : "U"}
                    </div>
                    <div>
                      <p className="font-bold text-foreground text-sm">{user.name || "No Name Provided"}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                      {user.displayId && (
                        <p className="text-[10px] font-mono font-bold text-muted-foreground/70 mt-0.5">{user.displayId}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditModal(user)}
                      className="size-8 rounded-lg"
                      aria-label={`Edit user ${user.name || user.email}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteTarget(user.id)}
                      className="size-8 rounded-lg text-destructive"
                      aria-label={`Delete user ${user.name || user.email}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-border/50 mt-3">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-widest ${roleBadgeClasses(user.role)}`}>
                    {user.role === 'ADMIN' && <Shield className="w-3 h-3" />}
                    {user.role === 'TECHNICIAN' && <Wrench className="w-3 h-3" />}
                    {user.role === 'CLIENT' && <User className="w-3 h-3" />}
                    {user.role}
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-widest ${statusBadgeClasses(user.status)}`}>
                    {user.status}
                  </span>
                </div>
                
                <ConfirmModal
                  isOpen={deleteTarget === user.id}
                  title="Verify Deletion"
                  message={`Permanently remove ${user.name}?`}
                  variant="danger"
                  confirmText="Delete"
                  onConfirm={() => handleDelete(user.id)}
                  onCancel={() => setDeleteTarget(null)}
                />
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-border/50 bg-muted/10">
            <p className="text-xs font-bold text-muted-foreground">
              Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="rounded-lg"
                aria-label="Go to previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              {[...Array(totalPages)].map((_, i) => (
                <Button
                  key={i}
                  variant={currentPage === i + 1 ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(i + 1)}
                  className="size-8 rounded-lg p-0"
                  aria-label={`Go to page ${i + 1}`}
                >
                  {i + 1}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="rounded-lg"
                aria-label="Go to next page"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* EDIT USER MODAL */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="sm:max-w-lg p-0 gap-0 rounded-2xl max-h-[90vh] overflow-y-auto" showCloseButton={false}>
          <DialogHeader className="p-8 pb-0">
            <div className="flex justify-between items-center">
              <div>
                <DialogTitle className="text-xl font-extrabold text-foreground">
                  Edit User {editingUser?.displayId ? `(${editingUser.displayId})` : ""}
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-1 font-medium">Modify credentials and access level.</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setEditingUser(null)}
                className="rounded-xl"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </DialogHeader>

          <form onSubmit={handleUpdate} className="p-8 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">User ID</Label>
                <Input
                  className="h-11 rounded-xl font-mono font-bold tracking-wide"
                  placeholder="RGUS-00001"
                  value={editFormData.displayId}
                  onChange={e => setEditFormData({ ...editFormData, displayId: e.target.value.toUpperCase() })}
                />
                <p className="text-[10px] text-muted-foreground mt-1">Sequential ID (format: RGUS-XXXXX). Leave empty to keep current.</p>
              </div>

              <div className="col-span-2">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Display Name</Label>
                <Input
                  required
                  className="h-11 rounded-xl"
                  value={editFormData.name}
                  onChange={e => setEditFormData({ ...editFormData, name: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Primary Email</Label>
                <Input
                  required
                  type="email"
                  className="h-11 rounded-xl"
                  value={editFormData.email}
                  onChange={e => setEditFormData({ ...editFormData, email: e.target.value })}
                />
              </div>

              <div className="col-span-1">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Account Role</Label>
                <select
                  className="w-full h-11 px-4 bg-background border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  value={editFormData.role}
                  onChange={e => setEditFormData({ ...editFormData, role: e.target.value })}
                >
                  <option value="CLIENT">Client</option>
                  <option value="TECHNICIAN">Technician</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              <div className="col-span-1">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Account Status</Label>
                <select
                  className="w-full h-11 px-4 bg-background border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  value={editFormData.status}
                  onChange={e => setEditFormData({ ...editFormData, status: e.target.value })}
                >
                  <option value="PENDING">Pending Approval</option>
                  <option value="APPROVED">Approved / Active</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </div>

              {editFormData.role === "TECHNICIAN" && (
                <div className="col-span-2">
                  <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Technician Specialization</Label>
                  <select
                    className="w-full h-11 px-4 bg-background border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                    value={editFormData.specialty || ""}
                    onChange={e => setEditFormData({ ...editFormData, specialty: e.target.value })}
                  >
                    <option value="">General Maintenance</option>
                    <option value="HVAC">BMS / HVAC Systems</option>
                    <option value="ELECTRICAL">Electrical / Power Systems</option>
                    <option value="PLUMBING">Plumbing & Pipework</option>
                    <option value="VEHICLE">Fleet / Vehicle Diagnostics</option>
                    <option value="SAFETY">Fire & Life Safety</option>
                  </select>
                </div>
              )}

              <div className="col-span-2">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Company Assignment</Label>
                <select
                  className="w-full h-11 px-4 bg-background border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  value={editFormData.companyId}
                  onChange={e => {
                    const companyId = e.target.value;
                    setEditFormData({
                      ...editFormData,
                      companyId,
                      baseFacilityId: facilities.some((facility) => facility.id === editFormData.baseFacilityId && facility.companyId === companyId)
                        ? editFormData.baseFacilityId
                        : "",
                    });
                  }}
                >
                  <option value="">No company</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>{company.name}</option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Base Facility</Label>
                <select
                  className="w-full h-11 px-4 bg-background border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
                  value={editFormData.baseFacilityId}
                  onChange={e => setEditFormData({ ...editFormData, baseFacilityId: e.target.value })}
                >
                  <option value="">No base facility</option>
                  {availableFacilities.map((facility) => (
                    <option key={facility.id} value={facility.id}>
                      {facility.name}{facility.company?.name ? ` - ${facility.company.name}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Password Reset</Label>
                <Input
                  type="password"
                  className="h-11 rounded-xl"
                  placeholder="Unchanged"
                  value={editFormData.password}
                  onChange={e => setEditFormData({ ...editFormData, password: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Profile Image URL</Label>
                <div className="relative">
                  <Camera className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                  <Input
                    type="text"
                    className="pl-10 h-11 rounded-xl"
                    placeholder="https://images.com/user.jpg"
                    value={editFormData.image}
                    onChange={e => setEditFormData({ ...editFormData, image: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="mx-0 mb-0 rounded-none border-none bg-transparent p-0 pt-4 flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingUser(null)}
                className="flex-1 h-11 rounded-xl"
              >
                Discard
              </Button>
              <Button
                type="submit"
                className="flex-2 h-11 rounded-xl shadow-lg shadow-primary/20"
              >
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}