import mongoose, { Schema, Document } from 'mongoose';

export interface IMenuItem extends Document {
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isAvailable: boolean;
}

const MenuSchema: Schema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true, enum: ['Makanan', 'Minuman', 'Dessert'] },
  image: { type: String, required: true },
  isAvailable: { type: Boolean, default: true },
});

export default mongoose.models.Menu || mongoose.model<IMenuItem>('Menu', MenuSchema);
