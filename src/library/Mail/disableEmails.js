const nodemailer = require("nodemailer");

let installed = false;

/**
 * Công tắc tổng tắt toàn bộ chức năng gửi email của CRM-BE.
 * Mặc định TẮT hoàn toàn (0 email đi ra từ mọi controller, route, cron).
 * Chỉ gửi email trở lại khi biến môi trường ENABLE_CRM_EMAILS=true được bật tường minh.
 */
function isEmailEnabled() {
  return process.env.ENABLE_CRM_EMAILS === "true";
}

function createDisabledTransporter() {
  return {
    sendMail(mailOptions, callback) {
      const to = Array.isArray(mailOptions?.to)
        ? mailOptions.to.join(", ")
        : String(mailOptions?.to || "");
      const subject = String(mailOptions?.subject || "");
      console.log(
        `[EMAIL_DISABLED] Đã chặn gửi email (ENABLE_CRM_EMAILS != true) → to="${to}" | subject="${subject}"`
      );
      const info = {
        messageId: `disabled-${Date.now()}`,
        accepted: [],
        rejected: [],
        response: "250 EMAIL_DISABLED",
        disabled: true,
      };
      if (typeof callback === "function") {
        callback(null, info);
        return;
      }
      return Promise.resolve(info);
    },
    verify(callback) {
      if (typeof callback === "function") {
        callback(null, true);
        return;
      }
      return Promise.resolve(true);
    },
    close() {},
  };
}

function installGlobalEmailKillSwitch() {
  if (installed) return;
  installed = true;

  if (isEmailEnabled()) {
    console.log("📧 [CRM-BE] ENABLE_CRM_EMAILS=true — Chức năng gửi email đang BẬT.");
    return;
  }

  const originalCreateTransport = nodemailer.createTransport.bind(nodemailer);
  nodemailer.createTransport = function wrappedCreateTransport(...args) {
    if (isEmailEnabled()) {
      return originalCreateTransport(...args);
    }
    return createDisabledTransporter();
  };

  console.log("🚫 [CRM-BE] Toàn bộ chức năng gửi email đã được TẮT (ENABLE_CRM_EMAILS != true).");
}

installGlobalEmailKillSwitch();

module.exports = {
  isEmailEnabled,
  installGlobalEmailKillSwitch,
};
