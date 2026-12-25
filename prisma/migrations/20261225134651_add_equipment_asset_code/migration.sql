-- AlterTable
ALTER TABLE `equipments` ADD COLUMN `assetCode` VARCHAR(20) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `equipments_assetCode_key` ON `equipments`(`assetCode`);
