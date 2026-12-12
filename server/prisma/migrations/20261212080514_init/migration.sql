-- CreateTable
CREATE TABLE `notifications` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `recipient` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `primaryChannel` ENUM('EMAIL', 'SMS') NOT NULL,
    `fallbackChannel` ENUM('EMAIL', 'SMS') NULL,
    `scheduledAt` DATETIME(3) NOT NULL,
    `status` ENUM('SCHEDULED', 'PROCESSING', 'SENT', 'FAILED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
    `deliveredChannel` ENUM('EMAIL', 'SMS') NULL,
    `lastError` TEXT NULL,
    `sentAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `notifications_status_idx`(`status`),
    INDEX `notifications_primaryChannel_idx`(`primaryChannel`),
    INDEX `notifications_createdAt_idx`(`createdAt`),
    INDEX `notifications_scheduledAt_idx`(`scheduledAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `delivery_attempts` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `notificationId` INTEGER NOT NULL,
    `channel` ENUM('EMAIL', 'SMS') NOT NULL,
    `attemptNumber` INTEGER NOT NULL,
    `isFallback` BOOLEAN NOT NULL,
    `status` ENUM('SUCCESS', 'FAILED') NOT NULL,
    `latencyMs` VARCHAR(191) NOT NULL,
    `errorMessage` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `delivery_attempts_notificationId_attemptNumber_key`(`notificationId`, `attemptNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `delivery_attempts` ADD CONSTRAINT `delivery_attempts_notificationId_fkey` FOREIGN KEY (`notificationId`) REFERENCES `notifications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
