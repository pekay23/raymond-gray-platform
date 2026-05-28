"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Eye, Edit2 } from "lucide-react";
import { DigitalIdCard } from "@/generated/prisma/client";
import { ThreeDCard } from "@/components/ui/3d-card";
import { FlipCard } from "@/components/ui/flip-card";
import { IdCardFront, type IdCardData } from "./IdCardFront";
import { IdCardBack } from "./IdCardBack";

// Extended type to include the joined user data
type DigitalIdCardWithUser = DigitalIdCard & {
  user: {
    name: string | null;
    email: string;
    image?: string | null;
  };
};

export function PublishedIdCardsTable({ onEditCard }: { onEditCard?: (userId: string) => void }) {
  const [cards, setCards] = useState<DigitalIdCardWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<DigitalIdCardWithUser | null>(null);

  useEffect(() => {
    fetch("/api/admin/id-cards/list")
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load published ID cards");
        return json;
      })
      .then((json) => {
        if (json.success && json.data) {
          setCards(json.data);
        }
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateString: Date | string | null) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  const isExpired = (expiresAt: Date | string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt).getTime() < new Date().getTime();
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-destructive/15 p-4 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-12 text-center">
        <p className="text-muted-foreground">No published ID cards found.</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role / Position</TableHead>
              <TableHead>Published Date</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cards.map((card) => {
              const expired = isExpired(card.expiresAt);
              return (
                <TableRow key={card.id}>
                  <TableCell>
                    <div className="font-medium">{card.name}</div>
                    <div className="text-sm text-muted-foreground">{card.user.email}</div>
                  </TableCell>
                  <TableCell>
                    <div>{card.position}</div>
                    <div className="text-sm text-muted-foreground">{card.division}</div>
                  </TableCell>
                  <TableCell>{formatDate(card.issuedAt)}</TableCell>
                  <TableCell>{card.showExpiry ? formatDate(card.expiresAt) : "Hidden"}</TableCell>
                  <TableCell>
                    {expired ? (
                      <Badge variant="destructive">Expired</Badge>
                    ) : (
                      <Badge variant="default" className="bg-green-600 hover:bg-green-700">Valid</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {onEditCard && (
                        <Button variant="ghost" size="sm" onClick={() => onEditCard(card.userId)}>
                          <Edit2 className="size-4 mr-1.5" />
                          Edit
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => setSelectedCard(card)}>
                        <Eye className="size-4 mr-1.5" />
                        Preview
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedCard} onOpenChange={(open) => !open && setSelectedCard(null)}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>ID Card Preview</DialogTitle>
          </DialogHeader>
          {selectedCard && (
            <div className="flex flex-col items-center gap-6 py-4">
              <p className="text-xs text-muted-foreground mb-2">Click the card to flip</p>
              <ThreeDCard>
                <FlipCard
                  front={
                    <IdCardFront
                      data={{
                        name: selectedCard.name,
                        position: selectedCard.position,
                        division: selectedCard.division,
                        companyName: selectedCard.companyName,
                        phone: selectedCard.phone,
                        email: selectedCard.email,
                        website: selectedCard.website,
                        address: selectedCard.address,
                        photoSrc: selectedCard.photoUrl || selectedCard.user.image || null,
                        expiresAt: selectedCard.expiresAt ? new Date(selectedCard.expiresAt).toISOString() : null,
                        showExpiry: selectedCard.showExpiry,
                      }}
                      scale={1.2}
                    />
                  }
                  back={<IdCardBack scale={1.2} />}
                />
              </ThreeDCard>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
