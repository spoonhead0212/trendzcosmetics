
import { Document, Schema, model, Types } from 'mongoose';

export interface IAddress extends Document {
  user: Types.ObjectId;
  label: 'Home' | 'Office' | 'Other';
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  localGovernmentArea: string;
  landmark?: string;
  isDefault: boolean;
}

const addressSchema = new Schema<IAddress>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    label: {
      type: String,
      enum: ['Home', 'Office', 'Other'],
      default: 'Home',
    },
    recipientName: {
      type: String,
      required: [true, 'Please provide recipient name'],
    },
    phone: {
      type: String,
      required: [true, 'Please provide a phone number'],
    },
    street: {
      type: String,
      required: [true, 'Please provide your street address'],
    },
    city: {
      type: String,
      required: [true, 'Please provide your city'],
    },
    state: {
      type: String,
      required: [true, 'Please provide your state'],
    },
    localGovernmentArea: {
      type: String,
      required: [true, 'Please provide your LGA'],
    },
    landmark: String,
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Address = model<IAddress>('Address', addressSchema);

export default Address;
