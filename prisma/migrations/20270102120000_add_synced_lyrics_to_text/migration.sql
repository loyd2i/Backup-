-- AlterTable
ALTER TABLE "Text" ADD COLUMN     "trackId" TEXT,
ADD COLUMN     "syncedLines" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Text_trackId_key" ON "Text"("trackId");

-- AddForeignKey
ALTER TABLE "Text" ADD CONSTRAINT "Text_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE SET NULL ON UPDATE CASCADE;
