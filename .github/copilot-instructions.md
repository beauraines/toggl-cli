# Copilot instructions

## Investigating issues and planning work

- Read the full issue, including comments and linked pull requests, then inspect the current default branch before proposing changes.
- Verify whether the reported behavior is still present. Check the current implementation and relevant history; a merged pull request or existing code may already resolve the issue even if the issue remains open.
- Keep the plan aligned with those findings. If the behavior is already fixed, say so and recommend whether the issue can be closed; do not propose reimplementing the fix. Identify any genuinely missing follow-up, such as regression coverage, separately from the reported bug.
- Do not claim that an issue, pull request, branch, or code change exists or is complete unless you verified that state. Distinguish recommendations from actions actually taken.

## Implementing changes

- Before editing, use the current branch when it is clearly intended for the requested change or the user explicitly asks you to work in it. Otherwise, work on a fresh branch dedicated to the requested change, based on the current default branch. Do not reuse a branch for an unrelated task.
- Write commit messages and pull request titles using the Conventional Commits format (for example, `fix(config): prevent overwriting existing files`).
- Keep commits and pull request changes in human-reviewable chunks: group related changes, and split a larger issue's work into smaller incremental commits when that improves reviewability.
- Keep each pull request focused on a single atomic issue or independently reviewable outcome; avoid combining unrelated work.
- When a pull request fully resolves an issue, include the closing reference `Resolves #<issue-number>` in its description. Do not add a closing reference unless the pull request actually resolves that issue.
- Treat authorization for one action narrowly. For example, permission to create a branch does not by itself authorize source edits, commits, or pull requests. If an action is denied, stop that action and its dependent steps; do not retry through a different tool or route.
- When implementation is authorized, make the smallest change that addresses the verified need. Create or update focused unit tests alongside every code change, including regression coverage for bug fixes, then run the relevant checks.
- Update documentation for every public API or behavior change. Add or update JSDoc comments on affected functions and classes, and update the README module overview or `docs/api.md` when the public surface, usage, options, or examples change.
- Before opening a pull request, inspect the repository for a pull request template and follow it if present.
- Report the exact branch, changes, and checks performed. Clearly state anything that was not done or could not be verified.

## Node.js code style

- Follow the repository's `package.json`, ESLint/formatter configuration, `.editorconfig`, and nearby code as the source of truth. Node.js repositories here use both CommonJS and ES modules and differ on indentation, quotes, and semicolons; do not impose one project's settings on another.
- Start new Node.js projects with ES modules (ESM). For existing projects, preserve the established module system and avoid mixing formats; in this repository, use CommonJS (`require` and `module.exports`) unless an ESM migration is explicitly requested.
- Prefer `const`; use `let` only for reassigned bindings and avoid `var`.
- Use existing naming patterns: camelCase for JavaScript identifiers, and follow the project's file-naming conventions (CLI command files may use kebab-case).
- Keep comments limited to non-obvious behavior that needs clarification.
