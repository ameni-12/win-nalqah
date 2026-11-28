# GitHub Automation — Win Nal9ah

## Development workflow

After completing every development task, follow this workflow.

### 1. Before starting

- Check the current Git branch.
- Run `git status`.
- Inspect existing modifications.
- Never overwrite or discard existing user changes.
- Work on the current branch unless explicitly instructed otherwise, subject to the branch policy below.

### 2. Branch policy

- `main` is the stable integration branch.
- For substantial development tasks (features, refactors, multi-file changes), create or reuse a `feat/` branch from an up-to-date `main`:

  ```bash
  git fetch origin
  git pull --ff-only origin main
  git switch -c feat/<short-description>
  ```

- Commit and push completed, tested work to that feature branch.
- Open a pull request into `main` for integration. Never merge it automatically and never bypass review.
- Small documentation or configuration changes may follow the existing policy: commit on the current branch and, if that branch is `main`, push with `git push origin main`.

### 3. Development

- Implement the requested functionality.
- Follow the existing project architecture.
- Maintain code quality and consistency.
- Test all relevant functionality.

### 4. Verification

Before committing:

- Run relevant tests.
- Run the production build (`npm run build`).
- Check for TypeScript and lint errors (`npm run lint`).
- When `server/` changed: `npm run typecheck`, `npm test` and `npm run build` inside `server/`; when the seed data changed: `npm run seed:check`.
- Review `git diff`.
- Fix issues before proceeding.

### 5. Automatic GitHub synchronization

After successful verification:

1. Stage only files changed by your current task.
2. Create a descriptive commit.
3. Push the commit to the existing GitHub remote (`origin`).
4. Push to the current branch:
   - Feature branch: `git push -u origin feat/<short-description>`, then open a pull request into `main`.
   - `main` (small documentation or configuration changes only): `git push origin main`.

Never force push.

Do not commit:

- `.env` files
- API keys or credentials
- Local Claude settings (`.claude/settings.local.json`)
- `node_modules`
- Build artifacts that are not tracked by the project
- Unrelated user changes

If the remote has unexpected changes, a merge conflict occurs, or tests fail, stop and report the issue instead of forcing a push.

### 6. Final report

After every task, report:

- Features implemented
- Files modified
- Tests and build results
- Commit hash
- Branch name
- GitHub push confirmation (and pull request link, if one was opened)

GitHub synchronization is part of completing every development task. Do not wait for the user to request it.
