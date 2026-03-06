-- CreateTable
CREATE TABLE `locations` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `locations_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attractionticket` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `location` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `price` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `attractionticket_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `package` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `price` DOUBLE NULL,
    `commission` INTEGER NULL,
    `details` TEXT NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `package_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bus` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `provider` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `seatCount` INTEGER NULL,
    `pricePerDay` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `bus_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InquiryBus` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `busId` INTEGER NOT NULL,

    INDEX `InquiryBus_busId_idx`(`busId`),
    UNIQUE INDEX `InquiryBus_inquiryId_busId_key`(`inquiryId`, `busId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hotel` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `price` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `hotel_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InquiryHotel` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `hotelId` INTEGER NOT NULL,

    INDEX `InquiryHotel_hotelId_idx`(`hotelId`),
    UNIQUE INDEX `InquiryHotel_inquiryId_hotelId_key`(`inquiryId`, `hotelId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rentalcar` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `brand` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `pricePerDay` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `rentalcar_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InquiryRentalCar` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `rentalCarId` INTEGER NOT NULL,

    INDEX `InquiryRentalCar_rentalCarId_idx`(`rentalCarId`),
    UNIQUE INDEX `InquiryRentalCar_inquiryId_rentalCarId_key`(`inquiryId`, `rentalCarId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `resto` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `price` DOUBLE NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `resto_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InquiryResto` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `restoId` INTEGER NOT NULL,

    INDEX `InquiryResto_restoId_idx`(`restoId`),
    UNIQUE INDEX `InquiryResto_inquiryId_restoId_key`(`inquiryId`, `restoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `touristspot` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NULL,
    `locationId` INTEGER NULL,
    `ticket` INTEGER NULL,
    `contact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `touristspot_locationId_idx`(`locationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InquiryTouristSpot` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `touristSpotId` INTEGER NOT NULL,

    INDEX `InquiryTouristSpot_touristSpotId_idx`(`touristSpotId`),
    UNIQUE INDEX `InquiryTouristSpot_inquiryId_touristSpotId_key`(`inquiryId`, `touristSpotId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PaymentStatus` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `approvedOwner` BOOLEAN NOT NULL DEFAULT false,
    `dpPaid` BOOLEAN NOT NULL DEFAULT false,
    `invoiceRequest` BOOLEAN NOT NULL DEFAULT false,
    `invoiceUrl` VARCHAR(191) NULL,
    `notifyOwner` BOOLEAN NOT NULL DEFAULT false,
    `finalPaymentRequested` BOOLEAN NOT NULL DEFAULT false,
    `fullyPaid` BOOLEAN NOT NULL DEFAULT false,
    `updatedAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `PaymentStatus_inquiryId_key`(`inquiryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FinanceReport` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `dpInvoiceUrl` VARCHAR(191) NULL,
    `dpReceiptUrl` VARCHAR(191) NULL,
    `finalInvoiceUrl` VARCHAR(191) NULL,
    `finalReceiptUrl` VARCHAR(191) NULL,
    `profit` DOUBLE NOT NULL DEFAULT 0,
    `loss` DOUBLE NOT NULL DEFAULT 0,
    `notes` TEXT NULL,
    `archived` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `FinanceReport_inquiryId_key`(`inquiryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `fullname` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `User_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Lead` (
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

    INDEX `Lead_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Inquiry` (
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

    INDEX `Inquiry_leadId_idx`(`leadId`),
    INDEX `Inquiry_salesId_idx`(`salesId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ConsultantInquiry` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `consultantId` INTEGER NOT NULL,
    `status` ENUM('RECEIVED', 'REVIEWING', 'PROPOSAL', 'NEGOTIATION', 'CLOSED') NOT NULL DEFAULT 'RECEIVED',
    `notes` TEXT NULL,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `isComplete` BOOLEAN NOT NULL DEFAULT false,

    INDEX `ConsultantInquiry_inquiryId_idx`(`inquiryId`),
    INDEX `ConsultantInquiry_consultantId_idx`(`consultantId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Costing` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `consultantId` INTEGER NULL,
    `subtotal` DOUBLE NOT NULL DEFAULT 0,
    `tax` DOUBLE NOT NULL DEFAULT 0,
    `total` DOUBLE NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Costing_inquiryId_key`(`inquiryId`),
    INDEX `Costing_consultantId_idx`(`consultantId`),
    INDEX `Costing_inquiryId_idx`(`inquiryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Rundown` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NULL,
    `notes` TEXT NULL,
    `isLocked` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Rundown_inquiryId_idx`(`inquiryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RundownDay` (
    `id` VARCHAR(191) NOT NULL,
    `rundownId` VARCHAR(191) NOT NULL,
    `dayNumber` INTEGER NOT NULL,
    `title` VARCHAR(191) NULL,
    `date` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `RundownDay_rundownId_idx`(`rundownId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RundownItem` (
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

    INDEX `RundownItem_dayId_idx`(`dayId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InvoiceAssignment` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `consultantId` INTEGER NOT NULL,
    `salesId` INTEGER NOT NULL,
    `adminId` INTEGER NOT NULL,
    `status` ENUM('SENT', 'ONPROGRESS', 'DONE', 'CANCELLED') NOT NULL DEFAULT 'SENT',
    `notes` TEXT NULL,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `isComplete` BOOLEAN NOT NULL DEFAULT false,
    `calculatedGrandTotal` DOUBLE NULL DEFAULT 0,
    `calculatedPricePerPax` DOUBLE NULL DEFAULT 0,

    UNIQUE INDEX `InvoiceAssignment_inquiryId_key`(`inquiryId`),
    INDEX `InvoiceAssignment_consultantId_idx`(`consultantId`),
    INDEX `InvoiceAssignment_salesId_idx`(`salesId`),
    INDEX `InvoiceAssignment_adminId_idx`(`adminId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AdditionalCost` (
    `id` VARCHAR(191) NOT NULL,
    `inquiryId` VARCHAR(191) NOT NULL,
    `inquiryBusId` VARCHAR(191) NULL,
    `inquiryHotelId` VARCHAR(191) NULL,
    `inquiryRestoId` VARCHAR(191) NULL,
    `inquiryRentalCarId` VARCHAR(191) NULL,
    `inquiryTouristSpotId` VARCHAR(191) NULL,
    `vendorId` INTEGER NOT NULL,
    `vendorType` VARCHAR(191) NOT NULL,
    `itemName` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `price` DOUBLE NOT NULL DEFAULT 0,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `unit` VARCHAR(191) NOT NULL DEFAULT 'unit',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    INDEX `AdditionalCost_inquiryId_idx`(`inquiryId`),
    INDEX `AdditionalCost_vendorId_vendorType_idx`(`vendorId`, `vendorType`),
    INDEX `AdditionalCost_inquiryBusId_idx`(`inquiryBusId`),
    INDEX `AdditionalCost_inquiryHotelId_idx`(`inquiryHotelId`),
    INDEX `AdditionalCost_inquiryRestoId_idx`(`inquiryRestoId`),
    INDEX `AdditionalCost_inquiryRentalCarId_idx`(`inquiryRentalCarId`),
    INDEX `AdditionalCost_inquiryTouristSpotId_idx`(`inquiryTouristSpotId`),
    UNIQUE INDEX `AdditionalCost_inquiryId_vendorId_vendorType_itemName_price__key`(`inquiryId`, `vendorId`, `vendorType`, `itemName`, `price`, `quantity`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CostingItem` (
    `id` VARCHAR(191) NOT NULL,
    `costingId` VARCHAR(191) NOT NULL,
    `itemType` ENUM('VENDOR_BASE', 'VENDOR_ADDITIONAL', 'SERVICE_FEE', 'TAX', 'ADMINISTRATION', 'OTHER') NOT NULL DEFAULT 'VENDOR_BASE',
    `vendorId` INTEGER NULL,
    `vendorType` VARCHAR(191) NULL,
    `additionalCostId` VARCHAR(191) NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `qty` INTEGER NOT NULL DEFAULT 1,
    `price` DOUBLE NOT NULL DEFAULT 0,
    `unit` VARCHAR(191) NULL DEFAULT 'unit',
    `vendorName` VARCHAR(191) NULL,
    `vendorContact` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `CostingItem_costingId_idx`(`costingId`),
    INDEX `CostingItem_vendorId_vendorType_idx`(`vendorId`, `vendorType`),
    INDEX `CostingItem_additionalCostId_idx`(`additionalCostId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Payment` (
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

    INDEX `Payment_inquiryId_idx`(`inquiryId`),
    INDEX `Payment_status_idx`(`status`),
    INDEX `Payment_paymentType_idx`(`paymentType`),
    INDEX `Payment_verifiedBy_idx`(`verifiedBy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notification` (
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
    `metadata` TEXT NULL,
    `readAt` DATETIME(3) NULL,
    `actionTakenAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Notification_userId_idx`(`userId`),
    INDEX `Notification_entityType_entityId_idx`(`entityType`, `entityId`),
    INDEX `Notification_type_idx`(`type`),
    INDEX `Notification_priority_idx`(`priority`),
    INDEX `Notification_isRead_idx`(`isRead`),
    INDEX `Notification_isArchived_idx`(`isArchived`),
    INDEX `Notification_createdAt_idx`(`createdAt`),
    INDEX `Notification_actionRequired_idx`(`actionRequired`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `attractionticket` ADD CONSTRAINT `attractionticket_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `package` ADD CONSTRAINT `package_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bus` ADD CONSTRAINT `bus_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryBus` ADD CONSTRAINT `InquiryBus_busId_fkey` FOREIGN KEY (`busId`) REFERENCES `bus`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryBus` ADD CONSTRAINT `InquiryBus_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `hotel` ADD CONSTRAINT `hotel_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryHotel` ADD CONSTRAINT `InquiryHotel_hotelId_fkey` FOREIGN KEY (`hotelId`) REFERENCES `hotel`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryHotel` ADD CONSTRAINT `InquiryHotel_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rentalcar` ADD CONSTRAINT `rentalcar_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryRentalCar` ADD CONSTRAINT `InquiryRentalCar_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryRentalCar` ADD CONSTRAINT `InquiryRentalCar_rentalCarId_fkey` FOREIGN KEY (`rentalCarId`) REFERENCES `rentalcar`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `resto` ADD CONSTRAINT `resto_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryResto` ADD CONSTRAINT `InquiryResto_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryResto` ADD CONSTRAINT `InquiryResto_restoId_fkey` FOREIGN KEY (`restoId`) REFERENCES `resto`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `touristspot` ADD CONSTRAINT `touristspot_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryTouristSpot` ADD CONSTRAINT `InquiryTouristSpot_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InquiryTouristSpot` ADD CONSTRAINT `InquiryTouristSpot_touristSpotId_fkey` FOREIGN KEY (`touristSpotId`) REFERENCES `touristspot`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaymentStatus` ADD CONSTRAINT `PaymentStatus_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FinanceReport` ADD CONSTRAINT `FinanceReport_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Lead` ADD CONSTRAINT `Lead_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Inquiry` ADD CONSTRAINT `Inquiry_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `Lead`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Inquiry` ADD CONSTRAINT `Inquiry_salesId_fkey` FOREIGN KEY (`salesId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ConsultantInquiry` ADD CONSTRAINT `ConsultantInquiry_consultantId_fkey` FOREIGN KEY (`consultantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ConsultantInquiry` ADD CONSTRAINT `ConsultantInquiry_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Costing` ADD CONSTRAINT `Costing_consultantId_fkey` FOREIGN KEY (`consultantId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Costing` ADD CONSTRAINT `Costing_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Rundown` ADD CONSTRAINT `Rundown_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RundownDay` ADD CONSTRAINT `RundownDay_rundownId_fkey` FOREIGN KEY (`rundownId`) REFERENCES `Rundown`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RundownItem` ADD CONSTRAINT `RundownItem_dayId_fkey` FOREIGN KEY (`dayId`) REFERENCES `RundownDay`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceAssignment` ADD CONSTRAINT `InvoiceAssignment_adminId_fkey` FOREIGN KEY (`adminId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceAssignment` ADD CONSTRAINT `InvoiceAssignment_consultantId_fkey` FOREIGN KEY (`consultantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceAssignment` ADD CONSTRAINT `InvoiceAssignment_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InvoiceAssignment` ADD CONSTRAINT `InvoiceAssignment_salesId_fkey` FOREIGN KEY (`salesId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdditionalCost` ADD CONSTRAINT `AdditionalCost_inquiryBusId_fkey` FOREIGN KEY (`inquiryBusId`) REFERENCES `InquiryBus`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdditionalCost` ADD CONSTRAINT `AdditionalCost_inquiryHotelId_fkey` FOREIGN KEY (`inquiryHotelId`) REFERENCES `InquiryHotel`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdditionalCost` ADD CONSTRAINT `AdditionalCost_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdditionalCost` ADD CONSTRAINT `AdditionalCost_inquiryRentalCarId_fkey` FOREIGN KEY (`inquiryRentalCarId`) REFERENCES `InquiryRentalCar`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdditionalCost` ADD CONSTRAINT `AdditionalCost_inquiryRestoId_fkey` FOREIGN KEY (`inquiryRestoId`) REFERENCES `InquiryResto`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdditionalCost` ADD CONSTRAINT `AdditionalCost_inquiryTouristSpotId_fkey` FOREIGN KEY (`inquiryTouristSpotId`) REFERENCES `InquiryTouristSpot`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CostingItem` ADD CONSTRAINT `CostingItem_additionalCostId_fkey` FOREIGN KEY (`additionalCostId`) REFERENCES `AdditionalCost`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CostingItem` ADD CONSTRAINT `CostingItem_costingId_fkey` FOREIGN KEY (`costingId`) REFERENCES `Costing`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_inquiryId_fkey` FOREIGN KEY (`inquiryId`) REFERENCES `Inquiry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_verifiedBy_fkey` FOREIGN KEY (`verifiedBy`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notification` ADD CONSTRAINT `Notification_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notification` ADD CONSTRAINT `Notification_senderId_fkey` FOREIGN KEY (`senderId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
