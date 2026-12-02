const express = require('express');
const router = express.Router();
const { sendTuitionReminders } = require('../../cron/cron_remind_tuition');

// POST /api/v1/emailmaketing/remind-tuition
// Gửi email nhắc học phí thủ công (không cần chờ cron)
router.post('/remind-tuition', async (req, res) => {
    try {
        const result = await sendTuitionReminders();
        if (result && result.skipped) {
            return res.status(200).json({ success: false, disabled: true, message: 'Chức năng gửi email nhắc học phí Chiến Binh K đang tạm tắt' });
        }
        return res.status(200).json({ success: true, message: 'Đã gửi email nhắc học phí thành công' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Lỗi khi gửi email', error: err.message });
    }
});

module.exports = router;
