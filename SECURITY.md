# Security

## Reporting a vulnerability

Keep vulnerability details private. If the repository offers **Report a vulnerability** under **Security**, use it to contact the maintainers. Include the affected package version, the impact and a minimal example with sensitive data removed. Keep credentials, personal data and exploit details out of public issues and comments.

## Handling imported data

Treat imported themes, component sheets and stored preferences as untrusted input. Validate them before use. The validators check complexity, references and supported CSS values. They do not sanitize arbitrary HTML, JavaScript or CSS.

Keep secrets out of themes and preference storage. Only use callbacks, render functions and raw stylesheet entries from trusted application code.

## Server rendering

Create a separate style collector for each request. Authorize inline scripts and styles with the nonces or hashes required by your Content Security Policy. Enforce authentication and access controls on your server.
