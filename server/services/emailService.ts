import nodemailer from 'nodemailer';

export interface BookingNotification {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  selectedPackage: string;
  preferredDate?: string;
  message: string;
}

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
  }

  async sendBookingNotification(
    recipientEmail: string,
    booking: BookingNotification
  ): Promise<void> {
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #8B7355; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #8B7355; }
            .value { margin-top: 5px; }
            .footer { text-align: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; color: #777; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Booking Request</h1>
              <p>Southern Grace Photography</p>
            </div>
            <div class="content">
              <p>You have received a new booking inquiry:</p>
              
              <div class="field">
                <div class="label">Customer Name:</div>
                <div class="value">${booking.customerName}</div>
              </div>
              
              <div class="field">
                <div class="label">Email:</div>
                <div class="value">${booking.customerEmail}</div>
              </div>
              
              <div class="field">
                <div class="label">Phone:</div>
                <div class="value">${booking.customerPhone}</div>
              </div>
              
              <div class="field">
                <div class="label">Selected Package:</div>
                <div class="value">${booking.selectedPackage}</div>
              </div>
              
              ${booking.preferredDate ? `
              <div class="field">
                <div class="label">Preferred Date:</div>
                <div class="value">${booking.preferredDate}</div>
              </div>
              ` : ''}
              
              <div class="field">
                <div class="label">Message:</div>
                <div class="value">${booking.message}</div>
              </div>
            </div>
            <div class="footer">
              <p>This is an automated notification from your Southern Grace Photography website.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const emailText = `
New Booking Request - Southern Grace Photography

Customer Name: ${booking.customerName}
Email: ${booking.customerEmail}
Phone: ${booking.customerPhone}
Selected Package: ${booking.selectedPackage}
${booking.preferredDate ? `Preferred Date: ${booking.preferredDate}\n` : ''}
Message: ${booking.message}
    `.trim();

    await this.transporter.sendMail({
      from: `"Southern Grace Photography" <${process.env.GMAIL_USER}>`,
      to: recipientEmail,
      subject: `New Booking Inquiry: ${booking.selectedPackage} - ${booking.customerName}`,
      text: emailText,
      html: emailHtml,
    });
  }
}

export const emailService = new EmailService();
