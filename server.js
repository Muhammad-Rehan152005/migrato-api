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
        // Grab the new email field!
        const { name, email, phone, age, education, currentCountry, targetCountry } = req.body;
        const file = req.file;

        const submitDate = new Date().toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short' });

        // Build the HTML layout
        const mailOptions = {
           from: `"${name} (Job Application)" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER, 
            replyTo: email, // BOOM: Client can now hit 'Reply'!
            subject: `New Application: ${name} ➔ ${targetCountry}`, 
            html: `
            <div style="background-color: #0b1120; padding: 40px 20px; width: 100%; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; box-sizing: border-box;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #1c2632; border: 1px solid #2a3a4d; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);">
                    
                    <div style="background-color: #111821; padding: 35px 20px; text-align: center; border-bottom: 4px solid #f5b016;">
                        <h2 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 1.5px; text-transform: uppercase;">Migrato Global</h2>
                        <p style="color: #f5b016; margin: 8px 0 0 0; font-size: 13px; font-weight: 800; letter-spacing: 1px;">NEW ELIGIBILITY CHECK</p>
                    </div>

                    <div style="padding: 40px 35px; background-color: #1c2632;">
                        <h3 style="color: #ffffff; border-bottom: 2px solid #2a3a4d; padding-bottom: 12px; margin-top: 0; font-size: 18px; text-transform: uppercase; letter-spacing: 0.5px;">Applicant Profile</h3>
                        
                        <table style="width: 100%; border-collapse: collapse; margin-top: 25px; font-size: 15px;">
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; width: 45%; color: #94a3b8; font-weight: 600;">Full Name:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #ffffff; font-weight: 700; font-size: 16px;">${name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #94a3b8; font-weight: 600;">Email Address:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; font-weight: 600;">
                                    <a href="mailto:${email}" style="color: #f5b016; text-decoration: none;">${email}</a>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #94a3b8; font-weight: 600;">Phone / WhatsApp:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #f8fafc; font-weight: 500;">${phone}</td>
                            </tr>
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #94a3b8; font-weight: 600;">Age:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #f8fafc; font-weight: 500;">${age}</td>
                            </tr>
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #94a3b8; font-weight: 600;">Highest Education:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #f8fafc; font-weight: 500;">${education}</td>
                            </tr>
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #94a3b8; font-weight: 600;">Country of Residence:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #f8fafc; font-weight: 500;">${currentCountry}</td>
                            </tr>
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #94a3b8; font-weight: 600;">Preferred Destination:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #f5b016; font-weight: 700;">${targetCountry}</td>
                            </tr>
                            <tr>
                                <td style="padding: 18px 0 4px 0; color: #94a3b8; font-weight: 600;">Date Submitted:</td>
                                <td style="padding: 18px 0 4px 0; color: #64748b; font-size: 13px;">${submitDate}</td>
                            </tr>
                        </table>
                    </div>

                    <div style="background-color: #111821; padding: 20px; border-top: 1px solid #2a3a4d; text-align: center;">
                        <p style="margin: 0 0 10px 0; color: #94a3b8; font-size: 14px; font-weight: 600;">📎 The applicant's CV/Resume is attached to this email.</p>
                        <p style="margin: 0; color: #94a3b8; font-size: 14px; font-weight: 600;">↩️ You can hit "Reply" to respond directly to ${name}.</p>
                    </div>
                </div>
                
                <div style="height: 40px;"></div>
            </div>
            `
        };

        if (file) {
            mailOptions.attachments = [{
                filename: file.originalname,
                content: file.buffer
            }];
        }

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

        // 2. Build the Enterprise Contact Ticket in Dark Mode HTML
        const mailOptions = {
            from: `"${name} (General Enquiry)" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            replyTo: email, // Your client can just hit 'Reply' and it goes to the user!
            subject: `New General Enquiry: ${name}`,
            
            // REPLACED 'text' WITH PREMIUM DARK MODE HTML
            html: `
            <div style="background-color: #0b1120; padding: 40px 20px; width: 100%; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; box-sizing: border-box;">
                
                <div style="max-width: 600px; margin: 0 auto; background-color: #1c2632; border: 1px solid #2a3a4d; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);">
                    
                    <div style="background-color: #111821; padding: 35px 20px; text-align: center; border-bottom: 4px solid #f5b016;">
                        <h2 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 1.5px; text-transform: uppercase;">Migrato Global</h2>
                        <p style="color: #f5b016; margin: 8px 0 0 0; font-size: 13px; font-weight: 800; letter-spacing: 1px;">NEW GENERAL ENQUIRY</p>
                    </div>

                    <div style="padding: 40px 35px; background-color: #1c2632;">
                        
                        <h3 style="color: #ffffff; border-bottom: 2px solid #2a3a4d; padding-bottom: 12px; margin-top: 0; font-size: 18px; text-transform: uppercase; letter-spacing: 0.5px;">Applicant Details</h3>
                        
                        <table style="width: 100%; border-collapse: collapse; margin-top: 25px; margin-bottom: 40px; font-size: 15px;">
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; width: 35%; color: #94a3b8; font-weight: 600;">Full Name:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #ffffff; font-weight: 700; font-size: 16px;">${name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; color: #94a3b8; font-weight: 600;">Email Address:</td>
                                <td style="padding: 14px 0; border-bottom: 1px solid #2a3a4d; font-weight: 600;">
                                    <a href="mailto:${email}" style="color: #f5b016; text-decoration: none;">${email}</a>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 18px 0 4px 0; color: #94a3b8; font-weight: 600;">Date Logged:</td>
                                <td style="padding: 18px 0 4px 0; color: #64748b; font-size: 13px;">${submitDate}</td>
                            </tr>
                        </table>

                        <h3 style="color: #ffffff; border-bottom: 2px solid #2a3a4d; padding-bottom: 12px; margin-top: 0; font-size: 18px; text-transform: uppercase; letter-spacing: 0.5px;">Message</h3>
                        
                        <div style="background-color: #111821; border: 1px solid #2a3a4d; border-radius: 12px; padding: 25px; margin-top: 20px;">
                            <p style="margin: 0; color: #f8fafc; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
                        </div>
                    </div>

                    <div style="background-color: #111821; padding: 20px; border-top: 1px solid #2a3a4d; text-align: center;">
                        <p style="margin: 0; color: #94a3b8; font-size: 14px; font-weight: 600;">↩️ You can hit "Reply" to this email to respond directly to ${name}.</p>
                    </div>
                </div>
                
                <div style="height: 40px;"></div>
            </div>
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