
import mongoose from "mongoose";

// Pay Schedule Setup Model
const ParentCostCenterSchema = new mongoose.Schema({

  code:{
    type: Number,
    required: true,
    maxlength: 150
  },
    cost_center: {
    type: String,
    required: true,
    maxlength: 150
  },
  cost_center_description: {
    type: String,
    required: true,
    maxlength: 150
  },
  employerId:{
    type: String,
    required: true,
    maxlength: 12  }

});

 const ParentCostCenter = mongoose.models.ParentCostCenter || mongoose.model('ParentCostCenter', ParentCostCenterSchema);
export default ParentCostCenter;