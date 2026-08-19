const Order = require('../models/Order');

const startCronJobs = () => {
  // Check every hour (3600000 ms)
  setInterval(async () => {
    try {
      // 10 hours ago
      const tenHoursAgo = new Date(Date.now() - 10 * 60 * 60 * 1000);
      
      const expiredOrders = await Order.find({
        orderType: 'standard',
        isPaid: false,
        isCancelled: { $ne: true },
        updatedAt: { $lt: tenHoursAgo }
      });

      if (expiredOrders.length > 0) {
        console.log(`Found ${expiredOrders.length} unpaid orders older than 10 hours. Cancelling...`);
        for (const order of expiredOrders) {
          order.isCancelled = true;
          order.cancelReason = 'Payment timeout (10 hours)';
          order.cancelledAt = new Date();
          await order.save();
        }
      }
    } catch (error) {
      console.error('Error in auto-cancel cron job:', error);
    }
  }, 3600000); // 1 hour interval
};

module.exports = { startCronJobs };
