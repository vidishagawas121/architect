import nodemailer from 'nodemailer';

export const isEmailConfigured = () => {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
};

const createTransporter = () => {
  if (!isEmailConfigured()) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendEnquiryNotifications = async (enquiry) => {
  const transporter = createTransporter();
  if (!transporter) {
    return {
      sent: false,
      reason: 'SMTP credentials not configured; enquiry saved in database.',
    };
  }

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'info@northwayarchitects.com';

  const results = { adminNotified: false, clientConfirmed: false };

  try {
    await transporter.sendMail({
      from,
      to: adminEmail,
      subject: `New ${enquiry.serviceInterested} Enquiry — ${enquiry.fullName}`,
      html: `
        <h2>New Website Enquiry — Northway Architects & Interiors</h2>
        <p><strong>Name:</strong> ${enquiry.fullName}</p>
        <p><strong>Phone:</strong> ${enquiry.phone}</p>
        <p><strong>Email:</strong> ${enquiry.email}</p>
        <p><strong>City:</strong> ${enquiry.city || 'Not specified'}</p>
        <p><strong>Service:</strong> ${enquiry.serviceInterested}</p>
        <p><strong>Project Type:</strong> ${enquiry.projectType || 'Not specified'}</p>
        <p><strong>Area:</strong> ${enquiry.approximateArea || 'Not specified'}</p>
        <p><strong>Budget:</strong> ${enquiry.budgetRange || 'Not specified'}</p>
        <p><strong>Preferred Contact:</strong> ${enquiry.preferredContactMethod}</p>
        <p><strong>Message:</strong><br/>${enquiry.message}</p>
      `,
    });
    results.adminNotified = true;
  } catch (err) {
    console.error('Admin enquiry email error:', err.message);
  }

  try {
    await transporter.sendMail({
      from,
      to: enquiry.email,
      subject: 'Thank you for contacting Northway Architects & Interiors',
      html: `
        <p>Dear ${enquiry.fullName},</p>
        <p>Thank you for reaching out to <strong>Northway Architects & Interiors</strong> regarding <strong>${enquiry.serviceInterested}</strong>.</p>
        <p>Our architectural and execution team has received your enquiry and will respond via your preferred method (${enquiry.preferredContactMethod}) shortly.</p>
        <p>Warm regards,<br/>Northway Architects & Interiors<br/>Model Colony, Shivajinagar, Pune</p>
      `,
    });
    results.clientConfirmed = true;
  } catch (err) {
    console.error('Client confirmation email error:', err.message);
  }

  return { sent: true, ...results };
};
