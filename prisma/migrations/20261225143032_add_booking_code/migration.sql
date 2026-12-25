-- AlterTable
ALTER TABLE `bookings` ADD COLUMN `bookingCode` VARCHAR(20) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `bookings_bookingCode_key` ON `bookings`(`bookingCode`);
