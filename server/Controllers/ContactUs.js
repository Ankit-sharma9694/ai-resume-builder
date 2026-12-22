const { contactUsEmail } = require("../Templates/contactFormRes")
const mailSender = require("../utils/mailSender")

exports.contactUsController = async (req, res) => {
  const { email, firstname, lastname, message, phoneNo, countrycode } = req.body || {}
  if (![email, firstname, message, phoneNo, countrycode].every((value) => typeof value === "string" && value.trim()) ||
      (lastname !== undefined && typeof lastname !== "string") ||
      email.length > 254 || firstname.length > 100 || (lastname || "").length > 100 ||
      phoneNo.length > 20 || countrycode.length > 10 || message.length > 5000) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid contact details",
    })
  }

  try {
    await mailSender(
      email,
      "Your Data send successfully",
      contactUsEmail(email, firstname, lastname, message, phoneNo, countrycode)
    )
    return res.json({
      success: true,
      message: "Email send successfully",
    })
  } catch (error) {
    console.error("Contact form email failed:", error.message)
    return res.status(500).json({
      success: false,
      message: "Unable to send your message",
    })
  }
}
