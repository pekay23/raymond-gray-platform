"use client";

import { useSession } from "next-auth/react";
import { IdCardFront, type IdCardData } from "@/components/admin/id-cards/IdCardFront";
import { ThreeDCard } from "@/components/ui/3d-card";
import { QRCodeSVG } from "qrcode.react";

interface DigitalIdCardProps {
  scale?: number;
}

export function DigitalIdCard({ scale = 1.2 }: DigitalIdCardProps) {
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-xl bg-muted text-muted-foreground">
        Loading ID Card...
      </div>
    );
  }

  // Use session data or defaults
  const cardData: IdCardData = {
    name: session.user.name || "Unknown Staff",
    position: session.user.role || "STAFF",
    division: session.user.staffDepartment || "Operations",
    companyName: "Raymond Gray Ltd.",
    phone: "+233 (0)20 000 0000",
    email: session.user.email || "staff@raymond-gray.org",
    website: "www.raymond-gray.org",
    address: "3rd Mukose Link, Accra",
    photoSrc: session.user.image || null,
  };

  const verificationUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/client/verify?id=${session.user.id}`;

  return (
    <div className="flex flex-col items-center space-y-6">
      <ThreeDCard className="overflow-hidden">
        <IdCardFront data={cardData} scale={scale} />
      </ThreeDCard>
      
      {/* Verification QR Code below the card (or back of the card) */}
      <div className="flex flex-col items-center justify-center rounded-xl bg-white p-4 shadow-sm border">
        <p className="mb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Verification QR Code
        </p>
        <div className="rounded-lg bg-white p-2 border">
          <QRCodeSVG
            value={verificationUrl}
            size={120}
            bgColor={"#ffffff"}
            fgColor={"#000000"}
            level={"H"}
            includeMargin={false}
          />
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          Scan to verify employment status
        </p>
      </div>
    </div>
  );
}
