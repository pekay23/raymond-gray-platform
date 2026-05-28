import AdminUsersPage from "../../../admin/users/page";

// Re-using the admin users page, but because we are rendering it at /staff/hr/users,
// the navigation header will reflect the staff context.
export default function HRUsersPage() {
  return <AdminUsersPage />;
}
