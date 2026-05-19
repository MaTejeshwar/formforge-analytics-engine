import mongoose, { Schema, Document } from 'mongoose';

export interface IFormField {
  id: string; // generated client-side or server-side as UUID
  type: 'multiple_choice' | 'multi_select' | 'short_text' | 'long_text' | 'rating' | 'slider' | 'dropdown';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[]; // for multiple_choice, multi_select, dropdown
  min?: number;       // for slider
  max?: number;       // for slider
  step?: number;      // for slider
  showIf?: {
    fieldId: string;
    value: string; // option that triggers visibility
  };
}

export interface IForm extends Document {
  title: string;
  description: string;
  slug: string;
  isPublished: boolean;
  fields: IFormField[];
  theme: 'light' | 'dark' | 'glassmorphism' | 'midnight_neon';
  instructorId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const FormFieldSchema = new Schema<IFormField>({
  id: { type: String, required: true },
  type: {
    type: String,
    enum: ['multiple_choice', 'multi_select', 'short_text', 'long_text', 'rating', 'slider', 'dropdown'],
    required: true,
  },
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  required: { type: Boolean, default: false },
  options: [{ type: String }],
  min: { type: Number, default: 0 },
  max: { type: Number, default: 10 },
  step: { type: Number, default: 1 },
  showIf: {
    fieldId: { type: String },
    value: { type: String },
  },
});

const FormSchema = new Schema<IForm>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    isPublished: { type: Boolean, default: false },
    fields: [FormFieldSchema],
    theme: {
      type: String,
      enum: ['light', 'dark', 'glassmorphism', 'midnight_neon'],
      default: 'glassmorphism',
    },
    instructorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

export const Form = mongoose.models.Form || mongoose.model<IForm>('Form', FormSchema);
