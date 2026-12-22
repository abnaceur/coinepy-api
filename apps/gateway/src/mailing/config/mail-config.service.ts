import * as path from 'path';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerOptions, MailerOptionsFactory } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';

@Injectable()
export class MailConfigService implements MailerOptionsFactory {
  constructor(private configService: ConfigService) {}

  createMailerOptions(): MailerOptions {
    return {
      transport: {
        host: process.env.MAIL_HOST || '127.0.0.1',
        port: Number(process.env.MAIL_PORT || 1025),
        secure: process.env.MAIL_SECURE === 'true',
        requireTLS: process.env.MAIL_REQUIRE_TLS === 'true',
        auth: process.env.MAIL_USER ? {
          user: process.env.MAIL_USER,
          pass: process.env.MAIL_PASSWORD,
        } : undefined,
      },
      template: {
        dir: path.join(process.env.PWD, 'apps/mailing/src/mail-templates'),
        adapter: new HandlebarsAdapter(),
        options: {
          partials: {
            dir: path.join(process.env.PWD, 'apps/mailing/src/mail-templates'),
            options: {
              strict: true,
            },
          },
        },
      },
    } as MailerOptions;
  }
}
