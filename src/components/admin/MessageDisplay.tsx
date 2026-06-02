import React from "react";

export function MessageDisplay({ message }: { message: string }) {
  // Extract Service badge if it exists in the format "[Service: XXX]"
  // The route.ts prepends this to the message, e.g., "[Service: Remote & Outsourcing] Hello there"
  let parsedMessage = message || "";
  let serviceType: string | null = null;
  
  const serviceMatch = parsedMessage.match(/^\[Service:\s*([^\]]+)\]\s*/i);
  if (serviceMatch) {
    serviceType = serviceMatch[1].trim();
    parsedMessage = parsedMessage.replace(serviceMatch[0], "");
  }

  const lines = parsedMessage.split('\n').filter(line => line.trim().length > 0);
  
  // Detection for structured patterns
  const isStructured = lines.some(line => line.includes(':') && line.split(':')[0].length < 30);
  
  return (
    <div className="space-y-4">
      {/* Service Type Badge - injected dynamically if detected in message payload */}
      {serviceType && (
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border/30">
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-70">
            Source Origin:
          </span>
          <span className="bg-primary/10 text-primary text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border border-primary/20">
            {serviceType}
          </span>
        </div>
      )}

      {!isStructured ? (
        <p className="text-foreground/90 font-medium text-[15px] italic leading-relaxed whitespace-pre-wrap break-words border-l-[3px] border-primary/20 pl-4 py-1 relative z-10">
          &quot;{parsedMessage}&quot;
        </p>
      ) : (
        <div className="relative z-10 space-y-5 pt-2">
          {lines.map((line, idx) => {
            if (line.includes(':')) {
              const [key, ...vals] = line.split(':');
              const value = vals.join(':').trim();
              
              // Header detection (all caps or contains certain words)
              if (line.toUpperCase() === line || line.startsWith('FROM')) {
                return (
                  <div key={idx} className="pt-3 pb-2 border-b border-border/50">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{line}</p>
                  </div>
                );
              }

              return (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-6 group/item border-l-2 border-transparent hover:border-primary/20 transition-all pl-3 -ml-3">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60 group-hover/item:opacity-100 transition-opacity pt-1">
                    {key.trim()}
                  </span>
                  <span className="sm:col-span-2 text-sm font-bold text-foreground tracking-tight leading-snug break-words">
                    {value || "-"}
                  </span>
                </div>
              );
            }
            
            return (
              <p key={idx} className="text-sm font-medium text-foreground/80 italic pl-5 border-l-2 border-primary/20 opacity-90">
                {line}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
}
