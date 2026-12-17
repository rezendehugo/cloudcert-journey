# CloudCert Journey — AWS Certification Practice Exams

[![Quality gate](https://github.com/rezendehugo/cloudcert-journey/actions/workflows/quality.yml/badge.svg)](https://github.com/rezendehugo/cloudcert-journey/actions/workflows/quality.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Learn cloud. Practice daily. Share the journey.**

I built this project during my AWS certification journey. I’m sharing the
study tools, lessons and practice questions in the hope they help someone else
on their journey too. Contributions and corrections are welcome.

[Stable app](https://rezendehugo.github.io/cloudcert-journey/) ·
[Beta preview](https://rezendehugo.github.io/cloudcert-journey/beta/) ·
[Contribute](CONTRIBUTING.md) · [Explore resources](docs/RESOURCES.md)

## Release channels

The stable site follows `main`. The beta preview follows the newest
`beta/*` branch by commit timestamp, with branch name as the tie breaker.
Use `beta/next` for everyday integration. Both versions pass the full quality
gate before Pages is updated. Promote a tested beta through a pull request to
`main`. See [the release workflow](docs/RELEASES.md).

Beta and stable keep separate browser-local study histories.

## AWS certification study tracks

| Track | Official certification |
| --- | --- |
| ![Cloud](docs/icons/cloud.svg) CLF-C02 | [AWS Certified Cloud Practitioner](https://aws.amazon.com/certification/certified-cloud-practitioner/) |
| ![AI](docs/icons/ai.svg) AIF-C01 | [AWS Certified AI Practitioner](https://aws.amazon.com/certification/certified-ai-practitioner/) |
| ![Architecture](docs/icons/architecture.svg) SAA-C03 | [AWS Certified Solutions Architect – Associate](https://aws.amazon.com/certification/certified-solutions-architect-associate/) |
| ![Business](docs/icons/business.svg) AIB-C01 | [AWS Certified AI Business Strategist](https://aws.amazon.com/certification/certified-ai-business-strategist/) |

The icons identify study topics. They are original illustrations, not AWS
credential badges.

## Practice exams and study tools

- Domain-based lessons and source references
- Practice questions with explanations and review flags
- Timed simulations, question navigation and results
- Notes and downloadable study reports
- English and optional Portuguese study resources
- Browser-local progress without an account or backend

![CloudCert Journey certification selection screen](docs/overview.png)

*Study home screen, captured from a clean automated browser session.*

## Get started

Use Node.js 24 or later.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. To build and preview the static site:

```sh
npm run build
npm start
```

Progress stays in the current browser’s IndexedDB. Clearing browser data removes
it. Question answers are included in the public build. The app reports raw
practice scores and cannot predict an official AWS result.

## Question bank credits

Thank you to the independent projects that share their practice banks under MIT licenses.

| Project | Used for | Links |
| --- | --- | --- |
| CloudCertPrep by Alex Santonastaso | CLF-C02, AIF-C01 | [Repository](https://github.com/nastaso/cloudcertprep) · [Practice site](https://www.cloudcertprep.io) |
| AI Business Strategist by zghanw | AIB-C01 | [Repository](https://github.com/zghanw/aws-ai-business-strategist) · [Practice site](https://zghanw.github.io/aws-ai-business-strategist/) |
| Solutions Architect Associate by zghanw | SAA-C03 | [Repository](https://github.com/zghanw/aws-solutions-architect-associate) · [Practice site](https://zghanw.github.io/aws-solutions-architect-associate/) |

See [content licensing](docs/CONTENT-LICENSING.md) for source references and notices.

## Awesome resources

Start with the [official AWS exam guides](https://docs.aws.amazon.com/aws-certification/latest/examguides/).
Explore [curated labs, examples and community projects](docs/RESOURCES.md) for
hands-on learning and additional practice.

## Help improve the journey

Open an issue for a correction or feature idea, or submit a pull request.
Please cite official documentation and include tests for behavior changes.
If the project helps you, a GitHub star is always appreciated.

## License and independence

Original project code and content are available under the [MIT License](LICENSE).
Imported questions retain their [third-party licenses](public/licenses/) and
attribution. See [content licensing](docs/CONTENT-LICENSING.md).

CloudCert Journey is an independent study project. It is not affiliated with,
endorsed by or sponsored by Amazon Web Services. AWS is a trademark of
Amazon.com, Inc. or its affiliates. Please do not contribute real exam questions.
