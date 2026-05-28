"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { IdCardFront, type IdCardData } from "@/components/admin/id-cards/IdCardFront";
import { IdCardBack } from "@/components/admin/id-cards/IdCardBack";
import { ThreeDCard } from "@/components/ui/3d-card";
import { FlipCard } from "@/components/ui/flip-card";
import { Loader2 } from "lucide-react";

export function MyIdCardViewer() {
  const [data, setData] = useState<IdCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    fetch("/api/user/id-card")
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Could not load ID Card");
        return json;
      })
      .then((json) => {
        if (json.data) {
          // Map database format to component format
          const dbCard = json.data;
          setData({
            name: dbCard.name,
            position: dbCard.position,
            division: dbCard.division,
            companyName: dbCard.companyName,
            phone: dbCard.phone,
            email: dbCard.email,
            website: dbCard.website,
            address: dbCard.address,
            photoSrc: dbCard.photoUrl,
            expiresAt: dbCard.expiresAt,
            showExpiry: dbCard.showExpiry,
          });
        } else {
          setError("Your Digital ID Card has not been published yet. Please contact an administrator.");
        }
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Digital ID"
        subtitle="View your digital identification card for access verification."
      />

      <SectionCard title="ID Card Preview">
        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="animate-spin text-muted-foreground size-8" />
          </div>
        ) : error ? (
          <div className="p-8 text-center text-muted-foreground">
            {error}
          </div>
        ) : data ? (
          <div className="flex flex-col items-center gap-6 py-4">
            <p className="text-xs text-muted-foreground mb-2">Click the card to flip</p>
            <ThreeDCard>
              <FlipCard
                front={<IdCardFront data={data} scale={1.2} />}
                back={<IdCardBack scale={1.2} />}
              />
            </ThreeDCard>
          </div>
        ) : null}
      </SectionCard>
    </div>
  );
}
