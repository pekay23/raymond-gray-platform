"use client";

import { useEffect, useState } from "react";
import { Trash2, UserPlus, Shield, User, Wrench, Loader2, Search, Edit2, X, Camera, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface UserRecord {
  id: string;
  name: string | null;
  email: string;
  role: string;
  image: string | null;
  emailVerified: string | null;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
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
  const [editFormData, setEditFormData] = useState({ name: "", email: "", password: "", role: "", image: "" });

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
        const res = await fetch("/api/admin/users");
        if (res.ok && !cancelled) {
          const data = await res.json();
          setUsers(data);
        }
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
      toast.error("Failed to update user");
    }
  };

  const openEditModal = (user: UserRecord) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "CLIENT",
      image: user.image || "",
      password: "" // Keep empty unless resetting
    });
  };

  // Filter Logic
  const filteredUsers = users.filter((user) =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Reset page when search changes
  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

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
              placeholder="Search by name, email, or role..."
              className="pl-10 h-10 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
        <div className="w-full overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Name</th>
                <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Email</th>
                <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Role</th>
                <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Verification</th>
                <th className="p-5 text-[11px] font-bold text-muted-foreground uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {isLoading ? (
                <tr><td colSpan={5} className="p-16 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary opacity-50" /></td></tr>
              ) : filteredUsers.length === 0 ? (
                <tr><td colSpan={5} className="p-16 text-center text-muted-foreground font-medium italic">No matches found for &quot;{searchTerm}&quot;</td></tr>
              ) : (
                <TooltipProvider delayDuration={200}>
                {paginatedUsers.map(user => (
                  <tr key={user.id} className="group hover:bg-muted/30 transition-colors">
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
                          {user.name ? user.name[0].toUpperCase() : "U"}
                        </div>
                        <span className="font-bold text-foreground text-sm">{user.name || "No Name Provided"}</span>
                      </div>
                    </td>
                    <td className="p-5">
                      <span className="text-sm font-medium text-muted-foreground">{user.email}</span>
                    </td>
                    <td className="p-5">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border ${
                        user.role === 'ADMIN' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                        user.role === 'TECHNICIAN' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        'bg-primary/10 text-primary border-primary/20'
                      }`}>
                        {user.role === 'ADMIN' && <Shield className="w-3 h-3" />}
                        {user.role === 'TECHNICIAN' && <Wrench className="w-3 h-3" />}
                        {user.role === 'CLIENT' && <User className="w-3 h-3" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="p-5">
                      {user.emailVerified
                        ? <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">Verified</span>
                        : <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md">Pending</span>
                      }
                    </td>
                    <td className="p-5">
                      <div className="flex justify-end gap-1.5">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => openEditModal(user)}
                              className="p-2.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                              aria-label={`Edit user ${user.name}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Edit user</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => setDeleteTarget(user.id)}
                              className="p-2.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                              aria-label={`Delete user ${user.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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
                    </td>
                  </tr>
                ))}
                </TooltipProvider>
              )}
            </tbody>
          </table>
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
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              {[...Array(totalPages)].map((_, i) => (
                <Button
                  key={i}
                  variant={currentPage === i + 1 ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(i + 1)}
                  className="rounded-lg w-8 h-8 p-0"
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
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* EDIT USER MODAL */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent className="sm:max-w-lg p-0 gap-0 rounded-2xl" showCloseButton={false}>
          <DialogHeader className="p-8 pb-0">
            <div className="flex justify-between items-center">
              <div>
                <DialogTitle className="text-xl font-extrabold text-foreground">Edit User</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1 font-medium">Modify credentials and access level.</p>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="p-2 rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>

          <form onSubmit={handleUpdate} className="p-8 space-y-6">
            <div className="grid grid-cols-2 gap-6">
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
