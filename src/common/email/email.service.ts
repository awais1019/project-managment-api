import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import * as nodeMailer from 'nodemailer';
@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendInvite(email: string, teamName: string, inviteLink: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const info = await this.mailerService.sendMail({
      to: email,
      subject: `You're invited to join ${teamName}!`,
      html: `<p>Hello,</p>
             <p>You have been invited to join the team <strong>${teamName}</strong>.</p>
             <p>Please click the link below to accept the invitation:</p>
             <a href="${inviteLink}">Join ${teamName}</a>
             <p>Best regards,<br/>The ${teamName} Team</p>`,
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    console.log('Prview URL: ', nodeMailer.getTestMessageUrl(info));
  }
}
