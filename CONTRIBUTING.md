# Contributing

Thanks for helping improve the study experience.

1. Open an issue for substantial changes or a questionable answer.
2. Fork the repository and create a short-lived branch.
3. Run `npm ci`. Write a failing test, implement the smallest fix, then refactor.
4. Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`.
5. Run `npm run e2e:static` against the build and open a pull request into `beta/next`.

For content changes, cite the official AWS exam guide or a source with verified
redistribution rights. Preserve attribution and license notices. Never submit
real exam questions, private notes, credentials or purchased course materials.

Pull requests run the quality gate. Updates to `main` and `beta/*` publish the
stable and beta channels after both pass checks. See [release workflow](docs/RELEASES.md).

## Dependency updates

Dependabot checks npm and GitHub Actions every Monday. Compatible patch and
minor updates are grouped. Security updates are enabled through GitHub's
repository security settings.

Verified patch and minor pull requests are squash-merged after the required
quality check passes. Major, unverified or maintainer-modified updates need
manual review. The merge workflow verifies signed Dependabot commits using trusted
default-branch code and never executes code from the dependency pull request. After merging, it
dispatches the quality and Pages workflow on `beta/next`. Branches must be
up to date with `beta/next`; a new verified Dependabot revision must pass CI again.
Branches with unsigned or human-authored commits require manual review.
