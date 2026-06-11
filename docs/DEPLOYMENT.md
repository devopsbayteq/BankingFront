# CI/CD - BankingFront (GitHub Actions -> AWS Amplify Hosting)

Pipeline: `.github/workflows/ci-cd.yml`

## Etapas del pipeline

| Job | Qué hace | Herramienta |
|-----|----------|-------------|
| `build-test` | Instala deps, corre unit tests con cobertura, hace el build | `npm ci`, Vitest, `tsc + vite build` |
| `static-analysis` | Análisis estático de código | ESLint + `tsc --noEmit` |
| `security` | Vulnerabilidades de dependencias + SAST | `npm audit` + GitHub CodeQL |
| `deploy` | Despliegue a Amplify Hosting (solo push a `main`) | AWS CLI (deploy manual de artefacto) |

`deploy` solo corre si `build-test`, `static-analysis` y `security` pasan, y únicamente en push a `main`.

> Nota: SonarQube/SonarCloud se omitió a propósito. El análisis estático usa ESLint + TypeScript y el de seguridad usa CodeQL (SAST nativo de GitHub) + `npm audit`.

---

## Qué se necesita de AWS

### 1. Una app de AWS Amplify Hosting (modo "manual deploy")

El pipeline NO conecta Amplify al repositorio; en su lugar Amplify recibe el artefacto ya construido (`dist/`) desde GitHub Actions. Crea la app una sola vez:

```bash
aws amplify create-app \
  --name BankingFront \
  --platform WEB \
  --region us-east-1

aws amplify create-branch \
  --app-id <APP_ID> \
  --branch-name main \
  --region us-east-1
```

Guarda el `appId` devuelto. Para una SPA (Vite/React) añade en la consola de Amplify una redirect rule:
`200 rewrite` de `/<*>` a `/index.html` para que el routing del cliente funcione.

### 2. Autenticación: IAM user existente (con access keys)

Reutilizas tu IAM user actual. Solo debes **adjuntarle una policy** con permisos de Amplify
(`amplify-deploy-policy.json`):

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": [
      "amplify:CreateDeployment",
      "amplify:StartDeployment",
      "amplify:GetJob",
      "amplify:GetBranch",
      "amplify:GetApp"
    ],
    "Resource": "arn:aws:amplify:us-east-1:<ACCOUNT_ID>:apps/<APP_ID>/*"
  }]
}
```

```bash
aws iam put-user-policy \
  --user-name <TU_IAM_USER> \
  --policy-name amplify-deploy \
  --policy-document file://amplify-deploy-policy.json
```

Genera (o reutiliza) un access key del user y guárdalo como secrets en GitHub
(`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`).

---

### 2-bis. (Opcional) Alternativa con rol IAM + OIDC (sin llaves estáticas)

**a) OIDC provider de GitHub (una vez por cuenta):**

```bash
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com \
  --thumbprint-list 6938fd4d98bab03faadb97b34396831e3780aea1
```

**b) Rol con trust policy restringida al repo `devopsbayteq/BankingFront`** (`trust-policy.json`):

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": { "token.actions.githubusercontent.com:aud": "sts.amazonaws.com" },
      "StringLike": { "token.actions.githubusercontent.com:sub": "repo:devopsbayteq/BankingFront:*" }
    }
  }]
}
```

```bash
aws iam create-role \
  --role-name github-amplify-deploy \
  --assume-role-policy-document file://trust-policy.json
```

**c) Permisos mínimos del rol** (`amplify-deploy-policy.json`):

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": [
      "amplify:CreateDeployment",
      "amplify:StartDeployment",
      "amplify:GetJob",
      "amplify:GetBranch",
      "amplify:GetApp"
    ],
    "Resource": "arn:aws:amplify:us-east-1:<ACCOUNT_ID>:apps/<APP_ID>/*"
  }]
}
```

```bash
aws iam put-role-policy \
  --role-name github-amplify-deploy \
  --policy-name amplify-deploy \
  --policy-document file://amplify-deploy-policy.json
```

Anota el ARN: `arn:aws:iam::<ACCOUNT_ID>:role/github-amplify-deploy`.

> Alternativa sin OIDC: IAM user con esos permisos y guardar `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` como secrets, reemplazando `role-to-assume`. OIDC es lo recomendado.

---

## Configuración en GitHub (Settings del repo)

### Secrets (`Settings > Secrets and variables > Actions > Secrets`)
| Nombre | Valor |
|--------|-------|
| `AWS_ACCESS_KEY_ID` | Access key del IAM user |
| `AWS_SECRET_ACCESS_KEY` | Secret del IAM user |

### Variables (`Settings > Secrets and variables > Actions > Variables`)
| Nombre | Ejemplo | Uso |
|--------|---------|-----|
| `AWS_REGION` | `us-east-1` | Región de la app Amplify |
| `AMPLIFY_APP_ID` | `d123abc456` | ID de la app Amplify |
| `AMPLIFY_BRANCH_NAME` | `main` | Rama de Amplify destino |
| `VITE_API_BASE_URL` | `http://bbol-poc-ssd-ia-api-01.us-east-1.elasticbeanstalk.com` | URL del API (inyectada en build) |

> `environment: production` está declarado en `deploy`. Opcionalmente crea ese Environment en GitHub para exigir aprobación manual.

---

## Antes del primer push

```bash
npm install   # regenera package-lock.json con ESLint
git add package.json package-lock.json eslint.config.js .github docs
git commit -m "ci: pipeline GitHub Actions + Amplify y ESLint"
git push origin main
```
