-- CreateTable
CREATE TABLE "NewsUpdate" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NewsUpdate_published_idx" ON "NewsUpdate"("published");

-- CreateIndex
CREATE INDEX "NewsUpdate_createdAt_idx" ON "NewsUpdate"("createdAt");
