const nodemailer = require("nodemailer");
const dotenv = require('dotenv');
dotenv.config();
const mailSender = async (email, title, body) => {
    const { MAIL_HOST, MAIL_USER, MAIL_PASS } = process.env;
    if (!MAIL_HOST || !MAIL_USER || !MAIL_PASS) {
        throw new Error("Email service is not configured");
    }

    const transporter = nodemailer.createTransport({
        host: MAIL_HOST,
        connectionTimeout: 90000,
        port: 465,
        secure: true,
        auth: {
            user: MAIL_USER,
            pass: MAIL_PASS,
        },
    });

    return transporter.sendMail({
        from: MAIL_USER,
        to: email,
        subject: title,
        html: body,
    });
}


module.exports = mailSender;