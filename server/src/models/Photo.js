import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    caption: { type: String, trim: true, maxlength: 200 },
    author: { type: String, trim: true, maxlength: 80 },
    category: { type: String, enum: ['food', 'rooms', 'parties', 'guests'], default: 'guests' },
    source: { type: String, enum: ['admin', 'guest'], default: 'guest' },
    rightsConfirmed: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'published', 'rejected'], default: 'pending' },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Photo', photoSchema);
