// Mock email service for demo
// In production, integrate with Resend API

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export class EmailService {
  private static mockMode = process.env.NODE_ENV !== 'production';

  static async sendEmail(options: EmailOptions): Promise<boolean> {
    if (this.mockMode) {
      console.log('📧 [MOCK EMAIL]');
      console.log('To:', options.to);
      console.log('Subject:', options.subject);
      console.log('Body:', options.html.substring(0, 100) + '...');
      return true;
    }

    // Integrate with Resend in production
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({ from: 'noreply@referchain.com', ...options });

    return true;
  }

  static async sendOTP(email: string, otp: string) {
    return this.sendEmail({
      to: email,
      subject: 'Your ReferChain Login Code',
      html: `
        <h2>Welcome to ReferChain!</h2>
        <p>Your login code is: <strong>${otp}</strong></p>
        <p>This code expires in 10 minutes.</p>
      `,
    });
  }

  static async sendMentorshipRequest(
    alumniEmail: string,
    studentName: string,
    message: string
  ) {
    return this.sendEmail({
      to: alumniEmail,
      subject: 'New Mentorship Request',
      html: `
        <h2>You have a new mentorship request!</h2>
        <p><strong>${studentName}</strong> would like to connect with you.</p>
        <p>Message: ${message}</p>
        <p><a href="${process.env.FRONTEND_URL}/alumni/requests">View Request</a></p>
      `,
    });
  }

  static async sendReferralToken(
    employerEmail: string,
    studentName: string,
    token: string
  ) {
    return this.sendEmail({
      to: employerEmail,
      subject: 'Referral Token for Verification',
      html: `
        <h2>Referral Verification Token</h2>
        <p>${studentName} has been referred by a verified alumni.</p>
        <p>Verification Token: <code>${token}</code></p>
        <p><a href="${process.env.FRONTEND_URL}/employer/verify?token=${token}">Verify Referral</a></p>
      `,
    });
  }
}






