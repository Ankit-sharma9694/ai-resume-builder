const { generateText } = require("../utils/gemini");

const generateContent = async (req, res) => {
    const { prompt } = req.body || {};
    if (typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({
            success: false,
            message: "A prompt is required",
        });
    }

    if (prompt.length > 20000) {
        return res.status(413).json({
            success: false,
            message: "Prompt is too long",
        });
    }

    try {
        const result = await generateText(prompt);

        return res.status(200).json({
            success: true,
            message: "Content generated successfully",
            result,
        });
    } catch (error) {
        console.error("Gemini generation error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to generate content",
        });
    }
};

module.exports = { generateContent };
