import { Schema, model } from 'mongoose';

const dogSchema = new Schema({
  name: { type: String, required: true },
  age: Number,
  breed: { type: Schema.Types.ObjectId, ref: 'Breed', required: true },
  vet: { type: Schema.Types.ObjectId, ref: 'Vet' },
  adopted: { type: Boolean, default: false },
  image: String,
  description: String,
  routines: [{ task: String, time: String }],
  care: [{ note: String, date: { type: Date, default: Date.now } }],
},
{ timestamps: true });

export const Dog = model('Dog', dogSchema);