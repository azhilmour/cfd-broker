import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

interface SigninRequest {
  email: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: SigninRequest = await request.json();
    const { email } = body;

    // Validate email
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      );
    }

    // Only send email in production
    if (process.env.NODE_ENV === 'production') {
      // Create transporter
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      // Generate login link (you can customize this logic)
      const loginToken = Buffer.from(`${email}-${Date.now()}`).toString('base64');
      const loginLink = `${process.env.NEXT_PUBLIC_APP_URL}/login?token=${loginToken}`;

      // Email content
      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: email,
        subject: 'Your Login Link - CFD Broker',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Welcome back to CFD Broker</h2>
            <p>Click the link below to access your account:</p>
            <a href="${loginLink}" 
               style="display: inline-block; background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0;">
              Login to Your Account
            </a>
            <p style="color: #666; font-size: 14px;">
              This link will expire in 24 hours. If you didn't request this, please ignore this email.
            </p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
    }

    return NextResponse.json(
      { 
        message: 'Login link sent to your email',
        email: email 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Signin error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
