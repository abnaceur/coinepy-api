import { Injectable, Logger } from "@nestjs/common";
import { MailerService } from "@nestjs-modules/mailer";

@Injectable()
export class MailingService {
  constructor(private mailerService: MailerService) {}

  private readonly logger = new Logger(MailingService.name);

  async sendEmail(mailData: any) {
    this.logger.log("Mailing data...", mailData);
    await this.mailerService.sendMail(mailData);
  }
}
