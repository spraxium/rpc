# Contributing

Use the Node.js range in `package.json` and install dependencies with the pinned pnpm.

~~~sh
pnpm install --frozen-lockfile
pnpm check
~~~

Run `pnpm test:examples` for backend integrations and `pnpm test:interop` for changes to the transport. After changing the adapter or the framework hooks, run `pnpm test:framework`. It builds the packages and runs the bundled bot fixture in separate local processes without logging in to Discord. Set `RPC_FRAMEWORK_FIXTURE` to the path of another compatible fixture to run it instead.

The bot adapter lives in `packages/spraxium`, the standalone gateway and shared server runtime in `packages/server`, the Node.js client in `packages/client`, and the wire contract in `packages/protocol`. When editing `gateway.proto`, run `pnpm proto:generate` and commit the generated file with the schema. CI checks the committed v1 descriptor for incompatible changes.

Keep behavior with the class that owns it. Pass dependencies through constructors and document public methods with JSDoc. Include the reason for the change and the checks you ran in the pull request. Report security issues privately as described in [SECURITY.md](SECURITY.md).

## Commit convention

Commits are validated by Commitlint and Husky using Conventional Commits with a mandatory leading emoji and scope (up to 200 characters):

~~~text
<emoji> <type>(<scope>): <description>
~~~

| Emoji | Type | When to use |
| --- | --- | --- |
| ✨ | `feat` | New feature |
| 🐛 | `fix` | Bug fix |
| 📝 | `docs` | Documentation only |
| ♻️ | `refactor` | Code change that neither fixes a bug nor adds a feature |
| ✅ | `test` | Adding or updating tests |
| 🔧 | `chore` | Build process, tooling, dependencies |
| ⚡️ | `perf` | Performance improvement |
| 🔒️ | `security` | Security fix or hardening |
| 🚀 | `release` | Release or version bump |
| 💥 | `breaking` | Breaking change |

Use the affected area as the scope, such as `rpc`, `client`, `server`, `protocol`, `ci`, or `repo`.

~~~text
✨ feat(server): support custom request deadlines
🐛 fix(client): close idle stream on cancellation
🔧 chore(ci): automate changeset releases
~~~

## npm release

Record package changes with `pnpm changeset` in your pull request. All RPC packages share a fixed version in `.changeset/config.json`.

When a changeset lands on `main`, the **Release** workflow (`release.yml`) runs the verification suite and opens or updates the version pull request (`🚀 release(rpc): bump package versions`). Merging that pull request stages the updated packages on npm through OIDC Trusted Publishing. The Git tags identify the staged commit.

Review and approve the staged versions in npm's **Staged Packages** tab with 2FA. Approve the protocol first, then the client and server, and the bot adapter last so users can install its dependencies as soon as it becomes available.

Publish the compatible framework version before merging a release that raises the framework peer range, and keep `compatibility/framework.json` aligned with `packages/spraxium/package.json`. Configure `release.yml` in `spraxium/rpc` as a trusted publisher for each RPC package on npm. The staging permission is sufficient.
