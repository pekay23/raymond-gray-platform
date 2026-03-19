const fs = require('fs');

function replaceInFile(filepath, replacements) {
    try {
        let content = fs.readFileSync(filepath, 'utf8');
        
        for (let r of replacements) {
            let match = content.match(r.pattern);
            if (match) {
                content = content.substring(0, match.index) + r.replacement + content.substring(match.index + match[0].length);
            } else {
                console.log(`Failed to match pattern in ${filepath}`);
                console.log('Pattern was:', r.pattern);
            }
        }

        fs.writeFileSync(filepath, content, 'utf8');
        console.log(`Processed ${filepath}`);
    } catch (err) {
        console.error(`Error processing ${filepath}:`, err);
    }
}

const appDir = 'd:/Projects/raymond-gray-platform/src/app';
const componentsDir = 'd:/Projects/raymond-gray-platform/src/components';

// 1. client/requests/page.tsx
replaceInFile(`${appDir}/(portal)/client/requests/page.tsx`, [
    {
        pattern: /<<<<<<< HEAD[\s\S]*?const requests = await prisma\.inquiry\.findMany\(\{[\s\S]*?orderBy: \{ createdAt: "desc" \},[\s\S]*?=======\n[\s\S]*?orderBy: \{ createdAt: 'desc' \}\n>>>>>>>.*?\n/g,
        replacement: `  const inquiries = await prisma.inquiry.findMany({
    where: {
      email: session.user.email || "",
      OR: search
        ? [
            { name: { contains: search, mode: "insensitive" } },
            { message: { contains: search, mode: "insensitive" } },
          ]
        : undefined,
    },
    orderBy: { createdAt: "desc" },\n`
    },
    {
        pattern: /<<<<<<< HEAD\n      \{\/\* Header \*\/\}[\s\S]*?<\/Button>\n      <\/div>\n=======[\s\S]*?\n>>>>>>>.*?\n/,
        replacement: `      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">My Requests</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {allRequests.length} request{allRequests.length !== 1 ? "s" : ""}. Click any row to view full details.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/services">
            <Plus className="w-4 h-4 mr-1.5" />
            New Request
          </Link>
        </Button>
      </div>\n`
    },
    {
        pattern: /\{requests\.length === 0 \? \([\s\S]*?<RequestsTable requests=\{requests\} \/>\n      \)\}/,
        replacement: `{allRequests.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-16 text-center">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-6 h-6 text-muted-foreground/50" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">No Requests Yet</h3>
          <p className="text-sm text-muted-foreground mb-4">You haven&apos;t submitted any service requests yet.</p>
          <Button asChild variant="outline" size="sm">
            <Link href="/services">
              <Plus className="w-4 h-4 mr-1.5" /> Create a Request
            </Link>
          </Button>
        </div>
      ) : (
        <RequestsTable requests={allRequests.map(req => ({
          id: req.id,
          name: null,
          email: session?.user?.email || null,
          phone: null,
          message: req.message,
          status: req.status,
          createdAt: req.createdAt,
          latitude: null,
          longitude: null
        }))} />
      )}`
    }
]);

// 2. admin/dashboard/page.tsx
replaceInFile(`${appDir}/(portal)/admin/dashboard/page.tsx`, [
    {
        pattern: /<<<<<<< HEAD\n          trend=\{`\$\{inquiries.*\} awaiting tech`\}\n          icon=\{<Clock className="w-5 h-5" \/>\}\n=======\n          trend=\{`\$\{allJobs.*\} pending action`\}\n          icon=\{<Clock className="text-white" \/>\}\n>>>>>>>.*?\n/,
        replacement: `          trend={\`\$\{allJobs.filter(i => (i.message.includes("Servicing") || i.type === 'VEHICLE') && (i.status === 'PENDING' || i.status === 'NEW')).length\} pending action\`}
          icon={<Clock className="w-5 h-5" />}
`
    },
    {
        pattern: /<<<<<<< HEAD\n            <Table>[\s\S]*?<TrendingUp className="w-4 h-4" \/>\n                      <\/Link>\n                    <\/TableCell>\n                  <\/TableRow>\n                \)\)}\n              <\/TableBody>\n            <\/Table>\n=======[\s\S]*?\n>>>>>>>.*?\n/,
        replacement: `            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead className="w-full">Summary</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allJobs.slice(0, 10).map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                      {format(new Date(job.createdAt), 'MMM dd, HH:mm')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
                          {job.name ? job.name[0].toUpperCase() : "U"}
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm leading-tight">{job.name}</p>
                          <p className="text-[11px] text-muted-foreground">{job.phone || "—"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {job.type === 'VEHICLE' ? (
                          <Badge variant="secondary">Vehicle</Badge>
                      ) : (
                          <ServiceBadge message={job.message} />
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs italic max-w-xs">
                      <span className="line-clamp-1" title={job.message}>&quot;{job.message}&quot;</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={job.detailLink}
                        className="inline-flex items-center justify-center h-8 w-8 bg-muted text-muted-foreground rounded-lg hover:bg-primary hover:text-primary-foreground transition-all shadow-sm"
                        aria-label={\`View inquiry \$\{job.id\}\`}
                      >
                        <TrendingUp className="w-4 h-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
`
    }
]);

// 3. client/dashboard/page.tsx
replaceInFile(`${appDir}/(portal)/client/dashboard/page.tsx`, [
    {
        pattern: /<<<<<<< HEAD\n  const activeJobs = myInquiries.filter\([\s\S]*?\);\n=======\n  \/\/ Find ALL active jobs.*? \n  const activeJobs = allRequests.filter\([\s\S]*?\);\n>>>>>>>.*?\n/,
        replacement: `  const activeJobs = allRequests.filter(job => job.status === "IN_PROGRESS" || job.status === "ASSIGNED");\n`
    },
    {
        pattern: /<<<<<<< HEAD\n\n        \{myInquiries\.length === 0[\s\S]*?\}<\/Badge>\n                  <\/TableCell>\n                  <TableCell className="text-sm text-muted-foreground italic max-w-xs">\n                    <span className="line-clamp-1">&quot;\{req\.message\}&quot;<\/span>\n                  <\/TableCell>\n                  <TableCell>\n                    <Link href="\/client\/requests">\n                      <ArrowRight className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" \/>\n                    <\/Link>\n                  <\/TableCell>\n                <\/TableRow>\n              \)\)}\n            <\/TableBody>\n          <\/Table>\n        \)\}\n=======[\s\S]*?>>>>>>>.*?\n/,
        replacement: `
        {allRequests.length === 0 ? (
          <div className="p-16 text-center">
            <MessageSquare className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-muted-foreground text-sm italic mb-4">You have no requests yet.</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/services">
                <Plus className="w-4 h-4 mr-2" /> Create Request
              </Link>
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-full">Message</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {allRequests.slice(0, 10).map((req) => (
                <TableRow key={req.id} className="cursor-pointer">
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      {format(new Date(req.createdAt), "MMM d, yyyy")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        req.status === "RESOLVED" ? "default" :
                        req.status === "IN_PROGRESS" ? "secondary" : "outline"
                      }
                    >
                      {req.status?.replace("_", " ") ?? "PENDING"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground italic max-w-xs">
                    <span className="line-clamp-1">&quot;{req.message}&quot;</span>
                  </TableCell>
                  <TableCell>
                    <Link href="/client/requests">
                      <ArrowRight className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
`
    }
]);

// 4. technician/dashboard/page.tsx
replaceInFile(`${appDir}/(portal)/technician/dashboard/page.tsx`, [
    {
        pattern: /<<<<<<< HEAD\n\n  \/\/ 1\. Fetch jobs[\s\S]*?const assignedJobs = await prisma\.inquiry\.findMany\(\{\n=======\n  \/\/ 1\. Fetch Inquiries[\s\S]*?const assignedInquiries = await prisma\.inquiry\.findMany\(\{\n>>>>>>>.*?\n/,
        replacement: `  // 1. Fetch Inquiries assigned to THIS technician
  const assignedInquiries = await prisma.inquiry.findMany({\n`
    },
    {
        pattern: /<<<<<<< HEAD\n      \{\/\* STATS GRID \*\/\}[\s\S]*?<\/TechStatCard>\n        <TechStatCard title="Total Completed" value=\{completedCount\} icon=\{<CheckCircle className="w-5 h-5" \/>\} variant="blue" \/>\n        <div className="bg-foreground text-background[\s\S]*?<\/div>\n        <\/div>\n=======\n      \{\/\* Stats \*\/\}[\s\S]*?<TechStatCard title="Completed" value=\{totalCompleted\} icon=\{<CheckCircle className="text-green-600" \/>\} \/>\n>>>>>>>.*?\n/,
        replacement: `      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <TechStatCard title="Active Jobs" value={allAssignedJobs.length} icon={<Clock className="w-5 h-5" />} variant="primary" />
        <TechStatCard title="Total Completed" value={totalCompleted} icon={<CheckCircle className="w-5 h-5" />} variant="blue" />
        <div className="bg-foreground text-background p-6 rounded-4xl border border-foreground shadow-2xl relative overflow-hidden group">
           <div className="absolute -right-6 -bottom-6 opacity-10 group-hover:rotate-12 transition-transform">
             <Zap className="w-24 h-24" />
           </div>
           <div className="relative z-10">
             <p className="text-background/40 text-[10px] font-black uppercase tracking-widest mb-1">Status</p>
             <p className="text-xl font-black tracking-tighter text-background">Ready for Dispatch</p>
             <div className="mt-4 flex items-center gap-2">
               <div className="px-3 py-1 bg-primary text-primary-foreground rounded-lg text-[9px] font-black uppercase tracking-widest">Available</div>
             </div>
           </div>
        </div>
`
    },
    {
        pattern: /<<<<<<< HEAD\n        <div className="divide-y divide-border\/30">\n          \{assignedJobs\.length === 0 \? \(\n            <div className="p-24 text-center">\n[\s\S]*?<Briefcase[\s\S]*?<\/div>\n              <h3 className="text-xl.*?>No Active Jobs<\/h3>\n              <p className="text-muted-foreground.*?>You have no jobs assigned at the moment\.<\/p>\n            <\/div>\n          \) : \(\n            assignedJobs\.map\(\(job\) => \(\n              <div key=\{job\.id\} className="p-10 hover:bg-muted\/30 transition-all flex flex-col lg:flex-row gap-10 justify-between items-start lg:items-center group">\n=======\n        <div className="divide-y divide-slate-100">\n          \{allAssignedJobs\.length === 0 \? \(\n            <div className="p-12 text-center text-slate-500">\n              <p>No active jobs assigned to you\.<\/p>\n            <\/div>\n          \) : \(\n            allAssignedJobs\.map\(\(job\) => \(\n              <div key=\{job\.id\} className="p-4 hover:bg-slate-50 transition flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">\n>>>>>>>.*?\n/,
        replacement: `        <div className="divide-y divide-border/30">
          {allAssignedJobs.length === 0 ? (
            <div className="p-24 text-center">
              <div className="w-20 h-20 bg-muted/20 border border-border/50 border-dashed rounded-4xl flex items-center justify-center mx-auto mb-8 animate-pulse">
                <Briefcase className="w-10 h-10 text-muted-foreground/20" />
              </div>
              <h3 className="text-xl font-black text-foreground tracking-tight mb-2">No Active Jobs</h3>
              <p className="text-muted-foreground font-medium italic">You have no jobs assigned at the moment.</p>
            </div>
          ) : (
            allAssignedJobs.map((job) => (
              <div key={job.id} className="p-10 hover:bg-muted/30 transition-all flex flex-col lg:flex-row gap-10 justify-between items-start lg:items-center group">
`
    },
    {
        pattern: /<<<<<<< HEAD\n                  href=\{`\/technician\/jobs\/\$\{job\.id\}`\}\n                  className=\{`flex items-center gap-4 px-10 py-5 rounded-4xl font-black text-xs uppercase tracking-\[0\.2em\] transition-all shadow-\[0_15px_30px_-5px_rgba\(0,0,0,0\.1\)\] active:scale-\[0\.98\] w-full lg:w-auto justify-center group\/btn relative overflow-hidden \$\{\n=======\n                  href=\{job\.detailLink\}\n                  className=\{`flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-sm transition shadow-sm w-full md:w-auto justify-center \$\{\n>>>>>>>.*?\n/,
        replacement: `                  href={job.detailLink}
                  className={\`flex items-center gap-4 px-10 py-5 rounded-4xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-[0_15px_30px_-5px_rgba(0,0,0,0.1)] active:scale-[0.98] w-full lg:w-auto justify-center group/btn relative overflow-hidden \${
`
    }
]);

// 5. admin/ActiveJobsList.tsx
replaceInFile(`${componentsDir}/admin/ActiveJobsList.tsx`, [
    {
        pattern: /<<<<<<< HEAD\n            <p className="text-\[13px\] text-muted-foreground font-medium italic line-clamp-1 mb-4 opacity-80 pl-\[52px\]">\n              &quot;\{job\.message\}&quot;\n            <\/p>\n\n            <div className="flex justify-end border-t border-border\/10 pt-3">\n              <Link \n                href=\{`\/admin\/inquiries\/\$\{job\.id\}`\} \n                className="text-\[10px\] font-black text-primary uppercase tracking-widest hover:underline flex items-center gap-1\.5 opacity-60 hover:opacity-100 transition-opacity"\n              >\n                Access Command Center <ArrowRight className="w-3 h-3" \/>\n=======\n            <div className="flex justify-between items-center mt-3 pl-11">\n              <p className="text-xs text-slate-500 truncate max-w-\[150px\]">\{job\.message\}<\/p>\n              <Link href=\{job\.detailLink \|\| `\/admin\/inquiries\/\$\{job\.id\}`\} className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1">\n                Monitor <ArrowRight className="w-3 h-3" \/>\n>>>>>>>.*?\n/,
        replacement: `            <p className="text-[13px] text-muted-foreground font-medium italic line-clamp-1 mb-4 opacity-80 pl-[52px]">
              &quot;{job.message}&quot;
            </p>

            <div className="flex justify-end border-t border-border/10 pt-3">
              <Link 
                href={job.detailLink || \`/admin/inquiries/\$\{job.id\}\`} 
                className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity"
              >
                Access Command Center <ArrowRight className="w-3 h-3" />`
    }
]);
