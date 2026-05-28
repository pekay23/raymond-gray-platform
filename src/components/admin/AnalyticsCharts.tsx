"use client";

import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

interface TimelineData {
  date: string;
  count: number;
}

interface ServiceData {
  name: string;
  value: number;
}

export function AnalyticsCharts({ timelineData, serviceData }: { timelineData: TimelineData[], serviceData: ServiceData[] }) {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    const delay = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(delay);
  }, []);

  // Guard clause: Don't render if data is empty to prevent crashes
  if (!timelineData || timelineData.length === 0) {
    return <div className="p-4 text-center text-muted-foreground">No analytics data available yet.</div>;
  }

  if (!isMounted) return <div className="grid xl:grid-cols-2 gap-8 mb-8 animate-pulse min-w-0"><div className="h-[300px] bg-muted/20 rounded-xl"></div><div className="h-[350px] bg-muted/20 rounded-xl"></div></div>;

  return (
    <div className="grid xl:grid-cols-2 gap-8 mb-8 min-w-0">

      {/* 1. VOLUME TREND */}
      <div className="bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border">
        <h3 className="text-lg font-bold mb-6">Inquiry Volume (Last 7 Days)</h3>
        {/* Fixed height container */}
        <div className="w-full min-w-0" style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <BarChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--card-foreground)' }}
                cursor={{ fill: 'var(--muted)' }}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. SERVICE DISTRIBUTION */}
      <div className="bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border flex flex-col">
        <h3 className="text-lg font-bold mb-6">Service Type Distribution</h3>
        {/* Fixed height container */}
        <div className="flex-1 w-full min-w-0" style={{ height: 350 }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <PieChart>
              <Pie
                data={serviceData}
                cx="50%"
                cy="40%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {serviceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--card-foreground)' }}
              />
              <Legend
                verticalAlign="bottom"
                align="center"
                layout="horizontal"
                iconType="circle"
                wrapperStyle={{
                  paddingTop: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color: 'var(--muted-foreground)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
