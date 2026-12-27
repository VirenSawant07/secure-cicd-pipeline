# 🛡️ Secure CI/CD Pipeline with Automated Vulnerability Scanning
[![DevSecOps Pipeline](https://github.com/VirenSawant07/secure-cicd-pipeline/actions/workflows/devsecops-pipeline.yml/badge.svg)](https://github.com/VirenSawant07/secure-cicd-pipeline/actions/workflows/devsecops-pipeline.yml)

A DevSecOps demo project: a small Node.js API whose GitHub Actions pipeline scans the code, dependencies, secrets, Terraform and container image, and **fails the build on critical findings**.

## 🏗️ Architecture

```mermaid
flowchart LR
    A["📦 Code Setup\n& Tests"] --> B["🔑 Vuln & Secret\nScan (Trivy FS)"]
    B --> C["🔬 SAST\n(CodeQL)"]
    C --> D["🐳 Docker\nBuild"]
    D --> E["🏗️ IaC Scan\n(Trivy Config)"]
    D --> F["🛡️ Container Scan\n& SBOM (Trivy)"]

    style A fill:#4CAF50,color:#fff
    style B fill:#FF9800,color:#fff
    style C fill:#9C27B0,color:#fff
    style D fill:#2196F3,color:#fff
    style E fill:#F44336,color:#fff
    style F fill:#F44336,color:#fff
```

## 📋 Pipeline Stages

| Stage | Tool | Purpose |
|-------|------|---------|
| **Code Setup** | Node.js, npm | Install dependencies, lint, and run unit tests |
| **Vuln & Secret Scan** | Trivy FS | Detect vulnerable dependencies and hardcoded secrets. **Blocks** on critical secrets and fixable critical CVEs |
| **SAST** | CodeQL | Static analysis for JavaScript security vulnerabilities |
| **Docker Build** | BuildKit | Multi-stage build with non-root user |
| **IaC Scan** | Trivy Config | Scan Terraform for misconfigurations. **Blocks** on critical ones |
| **Container Scan** | Trivy Image | Scan container image for CVEs; generate CycloneDX SBOM. **Blocks** on fixable critical CVEs |

## 🚀 Quick Start

### Prerequisites
- Node.js >= 22
- Docker
- Terraform >= 1.5 (for infrastructure)

### Local Development

```bash
# Install dependencies
npm ci

# Run in development mode (with --watch)
npm run dev

# Run tests
npm test

# Run linter
npm run lint
```

### Docker

```bash
# Build
docker build -t secure-cicd-app:latest .

# Run
docker run -p 3000:3000 secure-cicd-app:latest

# Health check
curl http://localhost:3000/health
```

## 🔍 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check — returns status, uptime, timestamp |
| `GET` | `/api/v1/info` | App info — returns name, version, environment |

## 🚦 The security gate

Each Trivy scan runs twice:

1. **Report:** every finding, of any severity, goes to the GitHub Security tab. This step never fails.
2. **Gate:** a second scan fails the job on `CRITICAL` findings. For CVEs, only when a fix exists.

They are separate because `trivy-action` ignores the severity filter when it writes SARIF, so failing on the report step would block on low-severity findings too.

**See it stop a bad change:** [this demo pull request](https://github.com/VirenSawant07/secure-cicd-pipeline/pull/2) adds a fake GitHub token and a package with a critical CVE. The pipeline fails and the image is never built. It stays open on purpose and is never merged.

**Accepted risk:** one critical Terraform finding (`AWS-0104`, open egress) is ignored, with the reason next to the rule in [`infra/main.tf`](infra/main.tf). Egress is limited to port 443.

**Known limit:** CodeQL findings are reported but do not block.

## 📁 Project Structure

```
secure-cicd-pipeline/
├── .github/workflows/
│   └── devsecops-pipeline.yml    # 6-stage DevSecOps pipeline
├── infra/
│   ├── main.tf                   # AWS ECS Fargate deployment
│   ├── variables.tf              # Terraform variables
│   └── outputs.tf                # Terraform outputs
├── src/
│   ├── index.js                  # Express application entry point
│   └── routes/
│       ├── health.js             # Health check endpoint
│       └── info.js               # App info endpoint
├── tests/
│   └── health.test.js            # API tests
├── .dockerignore
├── .eslintrc.json
├── .gitignore
├── Dockerfile                    # Multi-stage, non-root build
├── LICENSE
├── package.json
└── README.md
```

## 🔐 Security Features

- **Helmet.js** — Sets secure HTTP headers
- **CORS** — Enabled for all origins, because this is a public demo API
- **Rate Limiting** — 100 requests per 15-minute window
- **Non-root Docker user** — Container runs as `appuser`
- **Multi-stage build** — No npm in the runtime image, which removes its bundled packages and their CVEs
- **Health checks** — Docker and ECS health monitoring
- **SARIF uploads** — All scan results visible in GitHub Security tab
- **SBOM generation** — CycloneDX Software Bill of Materials

## ☁️ Infrastructure

The Terraform in `infra/` is scanned in CI but not deployed. To use it, set your own state bucket in the `backend` block first.

## 📜 License

[MIT](LICENSE)
