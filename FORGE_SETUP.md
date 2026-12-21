# INTENTRA Forge app setup

This branch adds a Jira issue-panel implementation alongside the original GitHub Pages prototype.

## What this version does
- Adds an INTENTRA panel to Jira work items.
- Reads the current Jira issue as the signed-in user.
- Runs transparent, deterministic checks for high priority, blocked/dependency labels, missing assignee, and overdue due dates.
- Displays detected signals and a rule-based score.
- Does not use a trained ML model, external data, automated actions, or autonomous agents.

## Deploy and share
1. Install Node.js and the Atlassian Forge CLI.
2. Authenticate with the Atlassian developer account that will own the app: `forge login`.
3. From the repository root, run `npm install`.
4. Register this app: `forge register`. Follow the CLI prompts and let Forge write the generated app ID into `manifest.yml`.
5. Validate: `forge lint`.
6. Deploy: `forge deploy -e production`.
7. In the Atlassian Developer Console, open this app → Distribution → Edit → enable **Sharing** (not just organization sharing if judges are external).
8. Select Jira as the install target, save, and copy the generated installation link.
9. Provide the link to judges. They need to be Jira site administrators to install.

The app cannot be deployed or given a valid install link until the app owner completes Forge registration and production deployment under their Atlassian account.
