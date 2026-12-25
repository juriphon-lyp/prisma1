
import { Equipment } from '../equipments.data.js';

export class UpdateEquipmentDto {
  name?: string;
  type?: Equipment['type'];
  status?: Equipment['status'];
  pricePerDay?: number;
  year?: number;
}
