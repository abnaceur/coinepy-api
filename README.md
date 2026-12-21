# Coinepy

A watchlist that turns cryptocurrency price changes into live updates and email alerts.

<p align="center">
  <img src="docs/portfolio/coinepy.webp" width="552" alt="Gold coins beside a climbing green chart and an arrow.">
</p>

Set up a watchlist, follow a coin over time and see which price movements meet the alert threshold. The tracker can notify a live client while a separate service handles email.

The [gateway](apps/gateway/src/gateway.controller.ts) exposes the watchlist API. The [tracker](apps/coin-tracker/src/) and [mailer](apps/mailing/src/) exchange work through RabbitMQ.

`NestJS` · `RabbitMQ` · `TypeORM` · `MySQL` · `WebSockets`

[Local setup](#local-setup) · [Following a request](#following-a-request)

## Local setup

This project began as a [technical exercise](https://github.com/abnaceur/nestJs-mailing-microservice/tree/master/docs/NestJSHomeAssignment.pdf). The codebase has since grown around the watchlist and notification services.

Use Git, Docker and Docker Compose. Work with a local test database and a mail catcher. Review the service configuration before starting containers. Replace any historical test settings with values for your own isolated environment.

1. Clone the repository and enter its root directory.
2. Review the configuration templates in `apps/gateway/` and `apps/mailing/`. Set local database, queue and mail values. Keep private settings outside commits.
3. Use a local mail sink, such as MailDev on SMTP port `1025`, for development messages.
4. Run `docker compose up --build` when the services point to your local environment.

## Following a request

The HTTP gateway listens on port `3000`. Start with the paginated watchlist endpoint, `GET /coinepy/watchlist/1/10`. The controller also defines search, history and watchlist operations. Review the corresponding service contracts before changing the response shape.

The [mailing controller](apps/mailing/src/mailing.controller.ts) provides the message boundary. For development, use a local inbox and a synthetic recipient.

```json
{
  "to": "demo@example.invalid",
  "from": "demo@example.invalid",
  "subject": "Watchlist update",
  "body": "A watched coin crossed the selected threshold."
}
```

## Credits

Built by [Abdeljalil Naceur](https://github.com/abnaceur) with [NestJS](https://nestjs.com/), [Docker](https://www.docker.com/), [Express](https://expressjs.com/) and [Jest](https://jestjs.io/).
