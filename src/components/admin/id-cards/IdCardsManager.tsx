"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IdCardGenerator } from "./IdCardGenerator";
import { PublishedIdCardsTable } from "./PublishedIdCardsTable";

export function IdCardsManager() {
  const [activeTab, setActiveTab] = useState("generate");
  const [editUserId, setEditUserId] = useState<string | null>(null);

  const handleEditCard = (userId: string) => {
    setEditUserId(userId);
    setActiveTab("generate");
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="bg-muted">
        <TabsTrigger value="generate">Generate New</TabsTrigger>
        <TabsTrigger value="manage">Manage Published</TabsTrigger>
      </TabsList>
      <TabsContent value="generate" className="space-y-6">
        <IdCardGenerator editUserId={editUserId} onEditComplete={() => setEditUserId(null)} />
      </TabsContent>
      <TabsContent value="manage" className="space-y-6">
        <PublishedIdCardsTable onEditCard={handleEditCard} />
      </TabsContent>
    </Tabs>
  );
}
