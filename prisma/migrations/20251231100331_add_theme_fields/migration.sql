-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_PageConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "qrCodeId" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT 'My Page',
    "backgroundColor" TEXT NOT NULL DEFAULT '#ffffff',
    "secondaryColor" TEXT,
    "backgroundType" TEXT NOT NULL DEFAULT 'solid',
    "titleColor" TEXT,
    "components" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PageConfig_qrCodeId_fkey" FOREIGN KEY ("qrCodeId") REFERENCES "QRCode" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_PageConfig" ("backgroundColor", "components", "createdAt", "id", "qrCodeId", "title", "updatedAt") SELECT "backgroundColor", "components", "createdAt", "id", "qrCodeId", "title", "updatedAt" FROM "PageConfig";
DROP TABLE "PageConfig";
ALTER TABLE "new_PageConfig" RENAME TO "PageConfig";
CREATE UNIQUE INDEX "PageConfig_qrCodeId_key" ON "PageConfig"("qrCodeId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
