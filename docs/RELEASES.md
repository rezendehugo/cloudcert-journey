# Release workflow

## Channels

| Channel | Branch | Site |
| --- | --- | --- |
| Stable | `main` | https://rezendehugo.github.io/cloudcert-journey/ |
| Beta | newest `beta/*` tip | https://rezendehugo.github.io/cloudcert-journey/beta/ |

Use `beta/next` as the normal integration branch. If multiple beta branches
exist, the workflow selects the tip with the newest Git commit timestamp.
Equal timestamps are resolved alphabetically by full ref name. Deleting a
candidate does not by itself trigger a deployment. Run **Quality and Pages**
on `main` to refresh the selection after deletion. With no beta branches,
the preview uses the stable revision.

The two channels use separate browser storage. Progress and notes in beta do
not appear in stable. Pages publishes both channels in one deployment.

## Daily development

1. Create a short-lived `feat/*`, `fix/*` or `docs/*` branch from `beta/next`.
2. Open a PR targeting `beta/next`. Include tests for behavior changes and
   wait for the **quality** check.
3. Squash-merge the feature PR. The beta preview updates after both channels
   pass the full test suite.
4. Review the preview and collect fixes in further PRs to `beta/next`.

Dependabot targets `beta/next`. Verified patch and minor updates can be
automatically squash-merged after CI. Major or modified updates require review.

## Promote a release

1. Test the beta site and confirm the selected revision in the Pages workflow
   log. Freeze changes to `beta/next` while preparing the release.
2. Open a PR from `beta/next` to `main`. Review the changes and wait for
   **quality**. Merge the release PR using a merge commit to preserve ancestry.
3. Pages publishes the stable version after the checks pass. Create a version
   tag and GitHub Release with generated notes for the release commit.
4. Sync `main` back into `beta/next` through a PR if needed, then resume work.

Keep release promotion manual. Feature fixes and dependency updates accumulate
in beta, while `main` receives reviewed releases. Avoid force pushes to either
channel. If a release fails, revert the release PR through a new PR and let CI
redeploy the previous behavior.

## Deployment safeguards

The workflow tests the exact stable and selected beta revisions, builds each
with its own URL base, and uploads one Pages artifact. The deployment job has
Pages permissions and does not execute application code. Concurrent runs are
cancelled in favor of the newest snapshot. Deployment is blocked when either
channel fails its checks. The `github-pages` environment allows `main` and
`beta/*` branches.
