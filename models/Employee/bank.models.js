
import mongoose from "mongoose";

// Pay Schedule Setup Model
const BankSchema = new mongoose.Schema({
    bank: {
    type: String,
    required: true,
    maxlength: 150
  },
  bank_description: {
    type: String,
    required: true,
    maxlength: 150
  },

  employerId:{
    type: String,
    required: true,
    maxlength: 12
  }

});

 const Bank = mongoose.models.Bank || mongoose.model('Bank', BankSchema);
export default Bank;