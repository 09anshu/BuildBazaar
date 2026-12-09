const { Queue, Worker } = require('bullmq');
const Order = require('../models/Order');
const { createNotification } = require('../controllers/notificationController');
const { createBullMQConnection, isRedisDisabled } = require('../config/redis');

const QUEUE_NAME = 'order-auto-cancel';
const PAYMENT_TIMEOUT_MS = 10 * 60 * 60 * 1000; // 10 hours
const FALLBACK_SWEEP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

let orderCancelQueue = null;
let orderCancelWorker = null;
let fallbackInterval = null;
let queueRedisConn = null;
let workerRedisConn = null;

/**
 * Cancels a single unpaid standard order if it is still unpaid and not cancelled.
 */
const cancelExpiredOrderById = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) return false;

  if (order.orderType !== 'standard' || order.isPaid || order.isCancelled) {
    return false;
  }

  order.isCancelled = true;
  order.cancelReason = 'Payment timeout (10 hours)';
  order.cancelledAt = new Date();
  const updatedOrder = await order.save();

  try {
    await createNotification(order.user, {
      type: 'general',
      title: 'Order Auto-Cancelled',
      message: `Your unpaid order #${order._id.toString().slice(-6).toUpperCase()} was automatically cancelled after 10 hours.`,
      link: `/order/${order._id}`,
    });
  } catch (notifErr) {
    console.error('Notification error (auto-cancel):', notifErr.message);
  }

  try {
    if (global.io) {
      global.io.to(order.user.toString()).emit('orderStatusChanged', updatedOrder);
    }
  } catch (emitErr) {
    console.error('Socket emit error (auto-cancel):', emitErr.message);
  }

  console.log(`Auto-cancelled unpaid order ${order._id} (Payment timeout)`);
  return true;
};

/**
 * Scans MongoDB for any unpaid standard orders older than 10 hours.
 * Used at startup to catch orders created offline/pre-BullMQ and as a fallback
 * when Redis is unavailable.
 */
const runExpiredOrdersSweep = async () => {
  try {
    const tenHoursAgo = new Date(Date.now() - PAYMENT_TIMEOUT_MS);
    const expiredOrders = await Order.find({
      orderType: 'standard',
      isPaid: false,
      isCancelled: { $ne: true },
      updatedAt: { $lt: tenHoursAgo },
    }).select('_id');

    if (expiredOrders.length > 0) {
      console.log(`Found ${expiredOrders.length} unpaid orders older than 10 hours. Cancelling...`);
      for (const order of expiredOrders) {
        await cancelExpiredOrderById(order._id);
      }
    }
  } catch (error) {
    console.error('Error in auto-cancel sweep:', error.message);
  }
};

const startFallbackInterval = () => {
  if (fallbackInterval) return;
  fallbackInterval = setInterval(runExpiredOrdersSweep, FALLBACK_SWEEP_INTERVAL_MS);
};

const stopFallbackInterval = () => {
  if (fallbackInterval) {
    clearInterval(fallbackInterval);
    fallbackInterval = null;
  }
};

const initBullMQ = () => {
  if (orderCancelQueue || isRedisDisabled()) return;

  queueRedisConn = createBullMQConnection();
  workerRedisConn = createBullMQConnection();

  if (!queueRedisConn || !workerRedisConn) return;

  const activateQueue = () => {
    if (orderCancelQueue) return;

    orderCancelQueue = new Queue(QUEUE_NAME, { connection: queueRedisConn });
    orderCancelQueue.on('error', (err) => {
      console.warn(`BullMQ Queue error: ${err.message}`);
    });

    orderCancelWorker = new Worker(
      QUEUE_NAME,
      async (job) => {
        if (job?.data?.orderId) {
          await cancelExpiredOrderById(job.data.orderId);
        }
      },
      { connection: workerRedisConn, concurrency: 5 }
    );

    orderCancelWorker.on('error', (err) => {
      console.warn(`BullMQ Worker error: ${err.message}`);
    });

    stopFallbackInterval();
    console.log('BullMQ order-auto-cancel queue and worker initialized');
  };

  if (queueRedisConn.status === 'ready') {
    activateQueue();
  } else {
    queueRedisConn.once('ready', activateQueue);
  }
};

/**
 * Schedules a delayed BullMQ job to auto-cancel an unpaid standard order after 10 hours.
 */
const scheduleOrderAutoCancel = async (orderId, delayMs = PAYMENT_TIMEOUT_MS) => {
  if (!orderId || !orderCancelQueue || !queueRedisConn || queueRedisConn.status !== 'ready') {
    return false;
  }

  try {
    const id = orderId.toString();
    const jobId = `auto-cancel-${id}`;
    const existing = await orderCancelQueue.getJob(jobId);
    if (existing) {
      await existing.remove();
    }

    await orderCancelQueue.add(
      'auto-cancel-order',
      { orderId: id },
      {
        jobId,
        delay: delayMs,
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: true,
        removeOnFail: 100,
      }
    );
    return true;
  } catch (err) {
    console.warn(`Failed to schedule auto-cancel job for order ${orderId}: ${err.message}`);
    return false;
  }
};

/**
 * Removes a pending auto-cancel job when an order is paid or manually cancelled.
 */
const cancelScheduledAutoCancel = async (orderId) => {
  if (!orderId || !orderCancelQueue || !queueRedisConn || queueRedisConn.status !== 'ready') {
    return false;
  }

  try {
    const job = await orderCancelQueue.getJob(`auto-cancel-${orderId.toString()}`);
    if (job) {
      await job.remove();
    }
    return true;
  } catch (err) {
    console.warn(`Failed to remove auto-cancel job for order ${orderId}: ${err.message}`);
    return false;
  }
};

const startCronJobs = () => {
  // Run an initial sweep for any overdue orders created while offline
  runExpiredOrdersSweep();
  // Start fallback hourly interval until BullMQ connects (or permanently if Redis is disabled/down)
  startFallbackInterval();
  // Initialize Redis-backed BullMQ queue & worker
  initBullMQ();
};

module.exports = {
  startCronJobs,
  scheduleOrderAutoCancel,
  cancelScheduledAutoCancel,
  cancelExpiredOrderById,
  PAYMENT_TIMEOUT_MS,
};
