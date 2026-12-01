const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: true, 
      trim: true 
    },

    description: { 
      type: String, 
      required: true 
    },

    date: { 
      type: String, 
      required: true 
    }, // YYYY-MM-DD

    time: { 
      type: String, 
      required: true
     }, // HH:mm
     
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
