const Booking = require('../models/Booking');
const asyncHandler = require('../utils/asyncHandler');

// Helper to normalize time ranges
const getTimeRange = (date, type, slot, start, end) => {
    const baseDate = new Date(date);
    baseDate.setHours(0, 0, 0, 0);

    let startTime = new Date(baseDate);
    let endTime = new Date(baseDate);

    if (type === 'Full Day') {
        startTime.setHours(0, 0, 0, 0);
        endTime.setHours(23, 59, 59, 999);
    } else if (type === 'Half Day') {
        if (slot === 'First Half') {
            startTime.setHours(0, 0, 0, 0);
            endTime.setHours(12, 0, 0, 0);
        } else {
            startTime.setHours(12, 0, 0, 0);
            endTime.setHours(23, 59, 59, 999);
        }
    } else if (type === 'Custom' && start && end) {
        const [startH, startM] = start.split(':').map(Number);
        const [endH, endM] = end.split(':').map(Number);
        startTime.setHours(startH, startM, 0, 0);
        endTime.setHours(endH, endM, 0, 0);
    }

    return { startTime, endTime };
};

exports.createBooking = asyncHandler(async (req, res) => {
    const { customerName, customerEmail, bookingDate, bookingType, bookingSlot, bookingTime } = req.body;

    let startStr, endStr;
    if (bookingType === 'Custom' && bookingTime) {
        startStr = bookingTime.from;
        endStr = bookingTime.to;
    }

    const { startTime, endTime } = getTimeRange(bookingDate, bookingType, bookingSlot, startStr, endStr);

    if (endTime <= startTime) {
        res.status(400);
        throw new Error('End time must be after start time.');
    }

    // Rule: (StartA < EndB) and (EndA > StartB)
    const overlap = await Booking.findOne({
        bookingDate: {
            $gte: new Date(new Date(bookingDate).setHours(0, 0, 0, 0)),
            $lt: new Date(new Date(bookingDate).setHours(24, 0, 0, 0))
        },
        startTime: { $lt: endTime },
        endTime: { $gt: startTime }
    });

    if (overlap) {
        res.status(400);
        throw new Error(`Booking overlap detected. Conflict with existing booking: ${overlap.bookingType} (${overlap.startTime.toLocaleTimeString()} - ${overlap.endTime.toLocaleTimeString()})`);
    }

    const newBooking = await Booking.create({
        customerName,
        customerEmail,
        bookingDate,
        bookingType,
        bookingSlot: bookingType === 'Half Day' ? bookingSlot : undefined,
        startTime,
        endTime
    });

    res.status(201).json({ success: true, message: 'Booking successful', booking: newBooking });
});

exports.getBookings = asyncHandler(async (req, res) => {
    const bookings = await Booking.find().sort({ bookingDate: -1, startTime: 1 }).limit(100);
    res.json(bookings);
});
