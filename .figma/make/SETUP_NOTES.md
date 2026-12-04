# Initial import setup notes

Bootstrap succeeds, and the deployment scripts use the supported Payload/Next.js
`.next` output with the `aws/lambda/nextjs` adapter.

Deployment and deploy-preview verification are blocked before the build starts
because the Figma environment ID cannot be resolved. The missing platform input
is `FIGMA_EID`; it is supplied by Figma project initialization rather than by a
user-managed environment variable.

After the project is initialized or connected to its Figma Payload environment,
rerun:

```sh
figma make verify-deploy
figma make verify-deploy-preview
```
