require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors()); // Allows your React frontend to connect

// Store the uploaded CV in memory temporarily so we can attach it to the email
const upload = multer({ storage: multer.memoryStorage() }); 

// Configure Hostinger SMTP (Forcing IPv4)
const transporter = nodemailer.createTransport({
    host: 'smtp.hostinger.com',
    port: 465,
    secure: true, // true for port 465
    auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_PASS  
    },
    // 🔥 NEW: This forces Node to use a standard IPv4 address instead of IPv6
    family: 4 
});

// The API Route to handle the Eligibility Form
app.post('/api/eligibility', upload.single('attachment'), async (req, res) => {
    try {
        const { name, phone, age, education, country } = req.body;
        const file = req.file;

        const submitDate = new Date().toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short' });

        // Build the text layout
        const mailOptions = {
            from: `"Migrato Global Portal" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER, // Sends it to the client's own inbox
            // replyTo: email,
            subject: `New Eligibility Check: ${name}`,
            text: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MIGRATO GLOBAL - ELIGIBILITY CHECK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

APPLICANT PROFILE
• Full Name:       ${name}
• Phone/WhatsApp:  ${phone}
• Age:             ${age}
• Education:       ${education}
• Target Country:  ${country}
• Date Submitted:  ${submitDate}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
* Note: The applicant's CV/Resume is attached to this email.
            `
        };

        // Attach the CV if it exists
        if (file) {
            mailOptions.attachments = [{
                filename: file.originalname,
                content: file.buffer
            }];
        }

        // Send the email!
        await transporter.sendMail(mailOptions);
        
        res.status(200).json({ success: true, message: "Application sent successfully!" });

    } catch (error) {
        console.error("Mailer Error:", error);
        res.status(500).json({ success: false, error: "Failed to send application." });
    }
});


// ==========================================
// ROUTE 2: CONTACT FORM
// ==========================================
app.post('/api/contact', upload.none(), async (req, res) => {
    try {
        // 1. Grab the exact fields from your Contact form
        const { name, email, message } = req.body;
        
        const submitDate = new Date().toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short' });

        // 2. Build the Enterprise Contact Ticket
        const mailOptions = {
            from: `"Migrato Global Portal" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            replyTo: email, // We add this back so your client can just hit 'Reply'
            subject: `New General Enquiry: ${name}`,
            text: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MIGRATO GLOBAL - NEW CONTACT ENQUIRY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 APPLICANT DETAILS
• Full Name:     ${name}
• Email Address: ${email}
• Date Logged:   ${submitDate}

📝 APPLICANT MESSAGE:
${message}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Action Required: You can hit "Reply" to this email to respond directly to ${name}.
            `
        };

        // 3. Send it!
        await transporter.sendMail(mailOptions);
        
        res.status(200).json({ success: true, message: "Contact enquiry sent successfully!" });

    } catch (error) {
        console.error("Contact Form Error:", error);
        res.status(500).json({ success: false, error: "Failed to send contact enquiry." });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend server running on port ${PORT}`));