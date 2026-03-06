/*
  Warnings:

  - You are about to drop the `Costing` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Inquiry` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Lead` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Notification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Payment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Rundown` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RundownDay` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RundownItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `attractionticket` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `bus` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `hotel` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `rentalcar` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `resto` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `touristspot` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `AdditionalCost` DROP FOREIGN KEY `AdditionalCost_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `ConsultantInquiry` DROP FOREIGN KEY `ConsultantInquiry_consultantId_fkey`;

-- DropForeignKey
ALTER TABLE `ConsultantInquiry` DROP FOREIGN KEY `ConsultantInquiry_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `Costing` DROP FOREIGN KEY `Costing_consultantId_fkey`;

-- DropForeignKey
ALTER TABLE `Costing` DROP FOREIGN KEY `Costing_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `CostingItem` DROP FOREIGN KEY `CostingItem_costingId_fkey`;

-- DropForeignKey
ALTER TABLE `FinanceReport` DROP FOREIGN KEY `FinanceReport_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `Inquiry` DROP FOREIGN KEY `Inquiry_leadId_fkey`;

-- DropForeignKey
ALTER TABLE `Inquiry` DROP FOREIGN KEY `Inquiry_salesId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryBus` DROP FOREIGN KEY `InquiryBus_busId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryBus` DROP FOREIGN KEY `InquiryBus_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryHotel` DROP FOREIGN KEY `InquiryHotel_hotelId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryHotel` DROP FOREIGN KEY `InquiryHotel_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryRentalCar` DROP FOREIGN KEY `InquiryRentalCar_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryRentalCar` DROP FOREIGN KEY `InquiryRentalCar_rentalCarId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryResto` DROP FOREIGN KEY `InquiryResto_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryResto` DROP FOREIGN KEY `InquiryResto_restoId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryTouristSpot` DROP FOREIGN KEY `InquiryTouristSpot_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `InquiryTouristSpot` DROP FOREIGN KEY `InquiryTouristSpot_touristSpotId_fkey`;

-- DropForeignKey
ALTER TABLE `InvoiceAssignment` DROP FOREIGN KEY `InvoiceAssignment_adminId_fkey`;

-- DropForeignKey
ALTER TABLE `InvoiceAssignment` DROP FOREIGN KEY `InvoiceAssignment_consultantId_fkey`;

-- DropForeignKey
ALTER TABLE `InvoiceAssignment` DROP FOREIGN KEY `InvoiceAssignment_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `InvoiceAssignment` DROP FOREIGN KEY `InvoiceAssignment_salesId_fkey`;

-- DropForeignKey
ALTER TABLE `Lead` DROP FOREIGN KEY `Lead_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Notification` DROP FOREIGN KEY `Notification_senderId_fkey`;

-- DropForeignKey
ALTER TABLE `Notification` DROP FOREIGN KEY `Notification_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_verifiedBy_fkey`;

-- DropForeignKey
ALTER TABLE `PaymentStatus` DROP FOREIGN KEY `PaymentStatus_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `Rundown` DROP FOREIGN KEY `Rundown_assignedToId_fkey`;

-- DropForeignKey
ALTER TABLE `Rundown` DROP FOREIGN KEY `Rundown_inquiryId_fkey`;

-- DropForeignKey
ALTER TABLE `RundownDay` DROP FOREIGN KEY `RundownDay_rundownId_fkey`;

-- DropForeignKey
ALTER TABLE `RundownItem` DROP FOREIGN KEY `RundownItem_dayId_fkey`;

-- DropForeignKey
ALTER TABLE `attractionticket` DROP FOREIGN KEY `attractionticket_locationId_fkey`;

-- DropForeignKey
ALTER TABLE `bus` DROP FOREIGN KEY `bus_locationId_fkey`;

-- DropForeignKey
ALTER TABLE `hotel` DROP FOREIGN KEY `hotel_locationId_fkey`;

-- DropForeignKey
ALTER TABLE `rentalcar` DROP FOREIGN KEY `rentalcar_locationId_fkey`;

-- DropForeignKey
ALTER TABLE `resto` DROP FOREIGN KEY `resto_locationId_fkey`;

-- DropForeignKey
ALTER TABLE `touristspot` DROP FOREIGN KEY `touristspot_locationId_fkey`;

-- AlterTable
ALTER TABLE `package` MODIFY `details` VARCHAR(191) NULL;

-- DropTable
DROP TABLE `Costing`;

-- DropTable
DROP TABLE `Inquiry`;

-- DropTable
DROP TABLE `Lead`;

-- DropTable
DROP TABLE `Notification`;

-- DropTable
DROP TABLE `Payment`;

-- DropTable
DROP TABLE `Rundown`;

-- DropTable
DROP TABLE `RundownDay`;

-- DropTable
DROP TABLE `RundownItem`;

-- DropTable
DROP TABLE `User`;

-- DropTable
DROP TABLE `attractionticket`;

-- DropTable
DROP TABLE `bus`;

-- DropTable
DROP TABLE `hotel`;

-- DropTable
DROP TABLE `rentalcar`;

-- DropTable
DROP TABLE `resto`;

-- DropTable
DROP TABLE `touristspot`;

-- CreateTable
CREATE TABLE `AttractionTicket` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `location` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `price` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AttractionTicket_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Bus` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `provider` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `seatCount` INTEGER NULL,
    `pricePerDay` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Bus_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Hotel` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `price` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Hotel_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RentalCar` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `brand` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `pricePerDay` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `RentalCar_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Resto` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `price` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Resto_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TouristSpot` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `ticket` INTEGER NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TouristSpot_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `fullname` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `users_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `leads` (
    `id` VARCHAR(191) NOT NULL,
    `userId` INTEGER NULL,
    `companyName` VARCHAR(191) NULL,
    `picName` VARCHAR(191) NOT NULL,
    `picPosition` VARCHAR(191) NULL,
    `contact` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NULL,
    `location` VARCHAR(191) NULL,
    `clientType` VARCHAR(191) NULL,
    `leadSource` VARCHAR(191) NULL,
    `visitType` VARCHAR(191) NULL,
    `destination` VARCHAR(191) NULL,
    `estimatedPax` INTEGER NULL,
    `estimatedDuration` INTEGER NULL,
    `estimatedDate` DATETIME(3) NULL,
    `specialRequest` VARCHAR(191) NULL,
    `inquiryDate` DATETIME(3) NULL,
    `proposalDate` DATETIME(3) NULL,
    `packageName` VARCHAR(191) NULL,
    `estimatedPrice` DOUBLE NULL,
    `proposalLink` VARCHAR(191) NULL,
    `leadStatus` ENUM('HOT', 'WARM', 'COLD') NULL,
    `statusReason` VARCHAR(191) NULL,
    `lastStatusUpdate` DATETIME(3) NULL,
    `internalNotes` VARCHAR(191) NULL,
    `nextActionDeadline` DATETIME(3) NULL,
    `finalStatus` ENUM('DEAL', 'LOST', 'HOLD', 'EXPIRED') NULL,
    `finalReason` VARCHAR(191) NULL,
    `finalDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `leads_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `inquiries` (
    `id` VARCHAR(191) NOT NULL,
    `leadId` VARCHAR(191) NOT NULL,
    `salesId` INTEGER NOT NULL,
    `companyName` VARCHAR(191) NULL,
    `picName` VARCHAR(191) NOT NULL,
    `picPosition` VARCHAR(191) NULL,
    `contact` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NULL,
    `location` VARCHAR(191) NULL,
    `sourceProspect` VARCHAR(191) NULL,
    `inquiryDate` DATETIME(3) NOT NULL,
    `inquiryTime` VARCHAR(191) NULL,
    `visitType` VARCHAR(191) NULL,
    `destinations` VARCHAR(191) NULL,
    `pax` INTEGER NULL,
    `paxType` VARCHAR(191) NULL,
    `durationDays` INTEGER NULL,
    `durationNights` INTEGER NULL,
    `departureEstimate` DATETIME(3) NULL,
    `budgetPerPerson` INTEGER NULL,
    `activities` TEXT NULL,
    `additionalNeeds` TEXT NULL,
    `statusLeads` ENUM('HOT', 'WARM', 'COLD') NULL DEFAULT 'COLD',
    `statusInquiry` ENUM('DEAL', 'LOST', 'HOLD', 'EXPIRED') NULL DEFAULT 'HOLD',
    `internalNotes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `paymentSummary` VARCHAR(191) NULL DEFAULT 'UNPAID',

    INDEX `inquiries_leadId_idx`(`leadId`),
    INDEX `inquiries_salesId_idx`(`salesId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `costings` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `consultantId` INTEGER NULL,
    `subtotal` DOUBLE NOT NULL DEFAULT 0,
    `tax` DOUBLE NOT NULL DEFAULT 0,
    `total` DOUBLE NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `costings_inquiryId_key`(`inquiryId`),
    INDEX `costings_consultantId_idx`(`consultantId`),
    INDEX `costings_inquiryId_idx`(`inquiryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rundowns` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NULL,
    `notes` VARCHAR(191) NULL,
    `isLocked` BOOLEAN NOT NULL DEFAULT false,
    `assignmentStatus` VARCHAR(191) NULL,
    `assignedToId` INTEGER NULL,
    `assignedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `rundowns_inquiryId_idx`(`inquiryId`),
    INDEX `rundowns_assignedToId_idx`(`assignedToId`),
    INDEX `rundowns_assignmentStatus_idx`(`assignmentStatus`),
    INDEX `rundowns_isLocked_idx`(`isLocked`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rundown_days` (
    `id` VARCHAR(191) NOT NULL,
    `rundownId` VARCHAR(191) NOT NULL,
    `dayNumber` INTEGER NOT NULL,
    `title` VARCHAR(191) NULL,
    `date` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `rundown_days_rundownId_idx`(`rundownId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rundown_items` (
    `id` VARCHAR(191) NOT NULL,
    `dayId` VARCHAR(191) NOT NULL,
    `time` VARCHAR(191) NULL,
    `title` VARCHAR(191) NOT NULL,
    `notes` TEXT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `category` ENUM('HOTEL', 'TRANSPORT', 'RESTO', 'TOURIST_SPOT', 'ATTRACTION', 'FREE_TEXT') NOT NULL,
    `referenceId` INTEGER NULL,
    `referenceType` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `rundown_items_dayId_idx`(`dayId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `payments` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `amount` DOUBLE NOT NULL,
    `paymentType` ENUM('DP', 'TERMIN', 'PELUNASAN') NOT NULL,
    `paymentDate` DATETIME(3) NOT NULL,
    `dueDate` DATETIME(3) NULL,
    `status` ENUM('PENDING', 'UPLOADED', 'VERIFIED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `proofUrl` VARCHAR(191) NULL,
    `receiptUrl` VARCHAR(191) NULL,
    `notes` TEXT NULL,
    `bankName` VARCHAR(191) NULL,
    `accountName` VARCHAR(191) NULL,
    `accountNumber` VARCHAR(191) NULL,
    `verifiedBy` INTEGER NULL,
    `verifiedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `currency` VARCHAR(191) NULL DEFAULT 'IDR',
    `method` VARCHAR(191) NULL DEFAULT 'MANUAL',
    `title` VARCHAR(191) NULL,

    INDEX `payments_inquiryId_idx`(`inquiryId`),
    INDEX `payments_status_idx`(`status`),
    INDEX `payments_paymentType_idx`(`paymentType`),
    INDEX `payments_verifiedBy_idx`(`verifiedBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id` VARCHAR(191) NOT NULL,
    `userId` INTEGER NOT NULL,
    `senderId` INTEGER NULL,
    `entityType` VARCHAR(191) NOT NULL,
    `entityId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `message` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `priority` VARCHAR(191) NOT NULL DEFAULT 'NORMAL',
    `actionRequired` BOOLEAN NOT NULL DEFAULT false,
    `actionType` VARCHAR(191) NULL,
    `actionUrl` VARCHAR(191) NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `isArchived` BOOLEAN NOT NULL DEFAULT false,
    `metadata` VARCHAR(191) NULL,
    `readAt` DATETIME(3) NULL,
    `actionTakenAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `notifications_userId_idx`(`userId`),
    INDEX `notifications_entityType_entityId_idx`(`entityType`, `entityId`),
    INDEX `notifications_type_idx`(`type`),
    INDEX `notifications_priority_idx`(`priority`),
    INDEX `notifications_isRead_idx`(`isRead`),
    INDEX `notifications_isArchived_idx`(`isArchived`),
    INDEX `notifications_createdAt_idx`(`createdAt`),
    INDEX `notifications_actionRequired_idx`(`actionRequired`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AttractionTicket` ADD CONSTRAINT `AttractionTicket_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Bus` ADD CONSTRAINT `Bus_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryBus` ADD CONSTRAINT `InquiryBus_busId_fkey` FOREIGN KEY (`busId`) REFERENCES `Bus`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryBus` ADD CONSTRAINT `InquiryBus_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Hotel` ADD CONSTRAINT `Hotel_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryHotel` ADD CONSTRAINT `InquiryHotel_hotelId_fkey` FOREIGN KEY (`hotelId`) REFERENCES `Hotel`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryHotel` ADD CONSTRAINT `InquiryHotel_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RentalCar` ADD CONSTRAINT `RentalCar_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryRentalCar` ADD CONSTRAINT `InquiryRentalCar_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryRentalCar` ADD CONSTRAINT `InquiryRentalCar_rentalCarId_fkey` FOREIGN KEY (`rentalCarId`) REFERENCES `RentalCar`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Resto` ADD CONSTRAINT `Resto_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryResto` ADD CONSTRAINT `InquiryResto_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryResto` ADD CONSTRAINT `InquiryResto_restoId_fkey` FOREIGN KEY (`restoId`) REFERENCES `Resto`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TouristSpot` ADD CONSTRAINT `TouristSpot_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryTouristSpot` ADD CONSTRAINT `InquiryTouristSpot_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryTouristSpot` ADD CONSTRAINT `InquiryTouristSpot_touristSpotId_fkey` FOREIGN KEY (`touristSpotId`) REFERENCES `TouristSpot`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaymentStatus` ADD CONSTRAINT `PaymentStatus_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FinanceReport` ADD CONSTRAINT `FinanceReport_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `leads` ADD CONSTRAINT `leads_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inquiries` ADD CONSTRAINT `inquiries_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `inquiries` ADD CONSTRAINT `inquiries_salesId_fkey` FOREIGN KEY (`salesId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ConsultantInquiry` ADD CONSTRAINT `ConsultantInquiry_consultantId_fkey` FOREIGN KEY (`consultantId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ConsultantInquiry` ADD CONSTRAINT `ConsultantInquiry_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `costings` ADD CONSTRAINT `costings_consultantId_fkey` FOREIGN KEY (`consultantId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `costings` ADD CONSTRAINT `costings_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rundowns` ADD CONSTRAINT `rundowns_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rundowns` ADD CONSTRAINT `rundowns_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rundown_days` ADD CONSTRAINT `rundown_days_rundownId_fkey` FOREIGN KEY (`rundownId`) REFERENCES `rundowns`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rundown_items` ADD CONSTRAINT `rundown_items_dayId_fkey` FOREIGN KEY (`dayId`) REFERENCES `rundown_days`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceAssignment` ADD CONSTRAINT `InvoiceAssignment_adminId_fkey` FOREIGN KEY (`adminId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceAssignment` ADD CONSTRAINT `InvoiceAssignment_consultantId_fkey` FOREIGN KEY (`consultantId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceAssignment` ADD CONSTRAINT `InvoiceAssignment_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceAssignment` ADD CONSTRAINT `InvoiceAssignment_salesId_fkey` FOREIGN KEY (`salesId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdditionalCost` ADD CONSTRAINT `AdditionalCost_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CostingItem` ADD CONSTRAINT `CostingItem_costingId_fkey` FOREIGN KEY (`costingId`) REFERENCES `costings`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `inquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_verifiedBy_fkey` FOREIGN KEY (`verifiedBy`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_senderId_fkey` FOREIGN KEY (`senderId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
