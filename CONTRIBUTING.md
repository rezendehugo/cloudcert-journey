# Contributing

Thanks for helping improve the study experience.

1. Open an issue for substantial changes or a questionable answer.
2. Fork the repository and create a short-lived branch.
3. Run `npm ci`. Write a failing test, implement the smallest fix, then refactor.
4. Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`.
5. Run `npm run e2e:static` against the build and open a pull request.

For content changes, cite the official AWS exam guide or a source with verified
redistribution rights. Preserve attribution and license notices. Never submit
real exam questions, private notes, credentials or purchased course materials.

Pull requests run the quality gate. Deployment runs only after checks pass on
`main`.
