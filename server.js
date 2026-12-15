const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { Resend } = require("resend");

const app = express();
const resend = new Resend(process.env.RESEND_API_KEY);

app.use(cors());
app.use(express.json());
app.post("/api/review-notification", async (req, res) => {
    try {
        const { name, rating, message } = req.body;

        if (!name || !rating || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill all review details."
            });
        }

        await resend.emails.send({
            from: "Kulamuniappa Biryani <onboarding@resend.dev>",
            to: ["kulamuniappabiryani1@gmail.com"],
            subject: "New Customer Review",
            text: `New review received!\n\nName: ${name}\nRating: ${rating} stars\nReview: ${message}`
        });

        res.json({ success: true, message: "Review notification sent!" });

    } catch (error) {
        console.error("Email error:", error);
        res.status(500).json({
            success: false,
            message: "Email could not be sent."
        });
    }
});
app.post("/api/owner-reply-notification", async (req, res) => {
    try {
        const { customerEmail, customerName, reply } = req.body;

        if (!customerEmail || !reply) {
            return res.status(400).json({
                success: false,
                message: "Customer email and reply are required."
            });
        }

        const result = await resend.emails.send({
            from: "Kulamuniappa Biryani <onboarding@resend.dev>",
            to: [customerEmail],
            subject: "Kulamuniappa Biryani - Owner Reply",
            text: `Hi ${customerName || "Customer"},\n\nThank you for your review!\n\nOwner Reply:\n${reply}\n\nThank you,\nKulamuniappa Biryani`
        });

        if (result.error) {
            throw new Error(result.error.message);
        }

        res.json({
            success: true,
            message: "Owner reply notification sent!"
        });

    } catch (error) {
        console.error("Owner reply email error:", error);
        res.status(500).json({
            success: false,
            message: "Owner reply email could not be sent."
        });
    }
});
app.get("/", (req, res) => {
    res.send("Kulamuniappa Biryani Backend is Running!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});