# Security Policy

<table width="100%">
  <thead>
    <tr>
      <th width="896" align="left">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./assets/icon-tip-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="./assets/icon-tip-light.svg" />
          <img alt="" src="./assets/icon-tip-light.svg" width="14" align="absmiddle" />
        </picture>
        &nbsp;Responsible Disclosure
      </th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>
        Please <strong>do not open public GitHub issues</strong> for suspected security vulnerabilities. Report them privately so a patch can be prepared before disclosure.
      </td>
    </tr>
  </tbody>
</table>

---

## Supported Versions

Invariant is a continuously updated static site with no backend or user accounts. Security fixes apply directly to the default branch:

<table width="100%">
  <thead>
    <tr>
      <th width="180" align="left">Branch</th>
      <th width="140" align="center">Supported</th>
      <th width="576" align="left">Notes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>main</code></td>
      <td align="center"><img src="https://img.shields.io/badge/supported-5a8f69?style=flat" alt="Supported" /></td>
      <td>Active release — receives all security, verification, and engine fixes</td>
    </tr>
  </tbody>
</table>

---

## Reporting a Vulnerability

1. **Private Advisory (Preferred):** Submit a report via [GitHub Security Advisories](https://github.com/curiousvolt/invariant/security/advisories/new).
2. **Include Details:** Provide the affected commit or file path, reproduction steps or a minimal proof of concept, and potential impact.

### Response Timeline

<table width="100%">
  <thead>
    <tr>
      <th width="340" align="left">Milestone</th>
      <th width="556" align="left">Target Window</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Initial acknowledgment</td>
      <td>Within <strong>48 hours</strong></td>
    </tr>
    <tr>
      <td>Triage &amp; severity confirmation</td>
      <td>Within <strong>5 business days</strong></td>
    </tr>
    <tr>
      <td>Patch &amp; coordinated advisory</td>
      <td>Within <strong>14–30 days</strong></td>
    </tr>
  </tbody>
</table>

---

## Scope

* **In scope:** Client-side HTML, KaTeX, and SVG rendering (`site/js/math.js`, `site/js/art.js`), local preview server path handling (`tools/serve.mjs`), verification scripts (`tools/verify.mjs`), and lesson modules under `site/data/`.
* **Out of scope:** External practice or article links on third-party sites, browser `localStorage` state on the user's own device, or vulnerabilities requiring local physical access.
