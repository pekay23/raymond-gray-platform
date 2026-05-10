import { Card, CardContent } from "@/components/ui/card";

export default function VehicleBookingDetailLoading() {
  return (
    <div className="space-y-6 animate-pulse pb-12">
      <div className="h-8 w-56 bg-muted rounded-lg" />
      <div className="h-4 w-72 bg-muted/60 rounded" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="h-5 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted/50 rounded" />
            <div className="h-4 w-3/4 bg-muted/50 rounded" />
            <div className="h-4 w-1/2 bg-muted/50 rounded" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="h-5 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted/50 rounded" />
            <div className="h-4 w-3/4 bg-muted/50 rounded" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
