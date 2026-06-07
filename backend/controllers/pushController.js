const Subscription = require('../models/Subscription');

exports.subscribe = async (req, res) => {
  try {
    const subscription = req.body;
    
    // Save or update the push subscription for this specific user
    await Subscription.findOneAndUpdate(
      { userId: req.user },
      { userId: req.user, subscription: subscription },
      { upsert: true, new: true }
    );
    
    res.status(201).json({ message: 'Push subscription saved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error saving push subscription' });
  }
};
