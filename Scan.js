import mongoose from 'mongoose';
const scanSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['url', 'headers'], required: true },
  target: { type: String, required: true, maxlength: 2048 },
  risk: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
  score: { type: Number, min: 0, max: 100, required: true },
  findings: [{ type: String }]
}, { timestamps: true });
export default mongoose.model('Scan', scanSchema);
