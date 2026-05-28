import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ChatInterface } from "@/components/portal/ChatInterface";

export const metadata = {
  title: "Messages | Staff Portal",
};

export default async function MessagesPage() {
  const session = await auth();
  
  if (!session?.user?.id) {
    redirect("/signin");
  }

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Messages</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Secure communications with team members and field technicians.
          </p>
        </div>
      </div>

      <div className="flex-1 bg-card border border-border/50 rounded-xl overflow-hidden flex shadow-sm min-h-[500px]">
        <ChatInterface 
          userId={session.user.id} 
          userName={session.user.name || "Unknown"} 
          userRole={session.user.role || "STAFF"} 
        />
      </div>
    </div>
  );
}
