-- AlterTable
ALTER TABLE `rundown` ADD COLUMN `assignedAt` DATETIME(3) NULL,
    ADD COLUMN `assignedToId` INTEGER NULL,
    ADD COLUMN `assignmentStatus` VARCHAR(191) NULL;

-- CreateIndex
CREATE INDEX `Rundown_assignedToId_idx` ON `Rundown`(`assignedToId`);

-- CreateIndex
CREATE INDEX `Rundown_assignmentStatus_idx` ON `Rundown`(`assignmentStatus`);

-- CreateIndex
CREATE INDEX `Rundown_isLocked_idx` ON `Rundown`(`isLocked`);

-- AddForeignKey
ALTER TABLE `Rundown` ADD CONSTRAINT `Rundown_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
