import mongoose, { Schema, Document } from 'mongoose';

// 1. Interfaces for TypeScript Type Safety
export interface ICartItem {
  _id?: mongoose.Types.ObjectId;
  product: mongoose.Types.ObjectId;
  quantity: number;
  price: number;
}

export interface ICart extends Document {
  user: mongoose.Types.ObjectId;
  cartItems: ICartItem[];
  totalCartPrice: number;
}

// 2. Cart Schema Definition
const cartSchema = new Schema<ICart>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Cart must belong to a user'],
      unique: true // Guarantees 1 cart per user in the database
    },
    cartItems: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: [true, 'Cart item must belong to a product']
        },
        quantity: {
          type: Number,
          default: 1,
          min: [1, 'Quantity cannot be less than 1']
        },
        price: {
          type: Number,
          required: [true, 'Cart item price is required']
        }
      }
    ],
    totalCartPrice: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// 3. Pre-Save Hook: Automate Total Calculation
cartSchema.pre('save', async function () {
  this.totalCartPrice = this.cartItems.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);
});

export const Cart = mongoose.model<ICart>('Cart', cartSchema);