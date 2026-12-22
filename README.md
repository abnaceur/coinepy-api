# Coinepy

A NestJS prototype that connects a cryptocurrency watchlist to live price updates and email alerts.

<p align="center">
  <img src="docs/portfolio/coinepy.webp" width="552" alt="Gold coins beside a climbing green chart and an arrow.">
</p>

[Gateway](apps/gateway/src/gateway.controller.ts) · [Coin tracker](apps/coin-tracker/src/) · [Mail service](apps/mailing/src/) · [Original assignment](docs/NestJSHomeAssignment.pdf)

## From a watchlist to an alert

1. The HTTP gateway receives a watchlist request and reads persistent records through TypeORM and MySQL.
2. The tracker processes changes and exposes live updates to connected clients.
3. RabbitMQ carries a message to the mail service when an alert needs to be sent.

The repository includes the original technical exercise and experimental data imports. Market integrations may have changed since the prototype was built.

## Local setup

Use Node.js, npm, Docker Compose and a local SMTP sink. The Compose file starts infrastructure. Launch the application processes separately from the repository root.

```sh
cp .env.example .env
```

Set a local MySQL root password and application password in `.env`. The three services share the root environment file. It includes the RabbitMQ URI and queue name. For local email checks, use a mail catcher and a recipient address you control.

```sh
docker compose up -d mysql rabbitmq
npm ci --legacy-peer-deps --ignore-scripts
npm run build
npm run build -- coin-tracker
npm run build -- mailing
```

The historical lockfile mixes NestJS peer versions, so the install command uses legacy peer resolution. The tracker defaults to the first 350 records. Set `TRACKER_START` and `TRACKER_END` for another interval. The start offset is inclusive and the end is exclusive.

Start the three services in separate terminals with `npm run start:dev -- gateway`, `npm run start:dev -- coin-tracker` and `npm run start:dev -- mailing`. The default HTTP port is `3000`. Set `INFURA_API_KEY` for requests to Ethereum mainnet. When running the standalone import scripts, export this variable in your shell.

Keep real passwords, mail accounts and provider keys out of tracked files. Keep `.env` local. The legacy TypeORM CLI also has a separate [configuration template](ormconfig.example.json).

This project uses MySQL 5.7 and automatic schema synchronization. Use an isolated development database with disposable data.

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
