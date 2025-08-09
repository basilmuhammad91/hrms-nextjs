import mongoose from 'mongoose'; 

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  isManager:{type:Boolean,default:false},
  role: { type: String, enum: ['SuperAdmin','Admin', 'User'], default: 'User' },
  subscription: { type: String, enum: ['Pro', 'Essential'], default: 'Pro' },
  // planId: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: 'SubscriptionPlanMaster',
  //   required: true
  // },
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  isActive: { type: Boolean, default: true }
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
