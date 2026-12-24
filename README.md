# EventHive

Event booking platform: React (Vite) + Spring Boot 4 (Java 21) + MySQL 8.4.

Features: event create/edit/delete, ticket booking, booking history and cancellation, live seat availability.

```
Browser -> frontend (nginx, :80) -> /api -> backend (:8080) -> db (:3306)
```

```
eventhive/
├── frontend/                 React app, Dockerfile, nginx.conf
├── backend/                  Spring Boot app, tests, Dockerfile
├── k8s/base/                 Manifests for local images
├── k8s/ghcr/                 Same manifests using GHCR images
├── scripts/smoke-test.sh     End-to-end check
├── docker-compose.yml        Local build
├── docker-compose.prod.yml   EC2 (pulls from GHCR)
└── .github/workflows/        Test, smoke test, publish, deploy
```

This is a test project. There is **no login**: anyone who can reach it can edit events, and can see bookings
if they know the email. Do not store real customer data, and limit who can reach it.

## 1. Docker (local)

```bash
docker compose up -d --build
./scripts/smoke-test.sh          # Git Bash / WSL on Windows; needs curl and python3
```
Open http://localhost:3000. Stop with `docker compose down` (add `-v` to wipe the database).

Without Docker for the app code: start only the database, then run each side.
```bash
docker run -d -p 3306:3306 -e MYSQL_DATABASE=eventhive -e MYSQL_USER=eventhive -e MYSQL_PASSWORD=eventhive -e MYSQL_RANDOM_ROOT_PASSWORD=yes mysql:8.4
cd backend && mvn spring-boot:run
cd frontend && npm ci && npm run dev      # http://localhost:5173
```

## 2. Kubernetes (local)

Using [kind](https://kind.sigs.k8s.io/):
```bash
docker compose build
kind create cluster --name eventhive
kind load docker-image eventhive-backend:local eventhive-frontend:local --name eventhive

kubectl create namespace eventhive
kubectl -n eventhive create secret generic db-secret --from-literal=password='pick-a-password'
kubectl apply -k k8s/base
kubectl -n eventhive get pods -w
kubectl -n eventhive port-forward svc/frontend 3000:80
```
With minikube, replace the two kind lines with `minikube start` and `minikube image load <image>` (one per image).
With Docker Desktop Kubernetes, skip them and open http://localhost:30080.

Useful while learning:
```bash
kubectl -n eventhive logs deploy/backend
kubectl -n eventhive describe pod -l app=backend
kubectl -n eventhive scale deploy/frontend --replicas=3
kubectl -n eventhive rollout restart deploy/backend
```

## 3. GitHub Actions -> GHCR

```bash
git init -b main
git add .
git commit -m "EventHive"
git remote add origin https://github.com/<you>/eventhive.git
git push -u origin main
```
The workflow runs: **test -> smoke (full Docker stack) -> publish**. Pull requests stop before publish.
No secrets are needed for publishing. Images:

- `ghcr.io/<you>/eventhive-backend:latest` and `:<commit-sha>`
- `ghcr.io/<you>/eventhive-frontend:latest` and `:<commit-sha>`

New GHCR packages are private. Either make each one public (package page -> Package settings -> Change visibility),
or log in wherever you pull, using a classic token with only `read:packages`.

## 4. EC2

Launch Ubuntu 24.04, 4 GB RAM recommended for MySQL plus Java (for example t3.medium). Security group inbound:
port 22 and port 80, **source "My IP"**. Do not open 3306 or 8080. AWS may charge for the instance, so stop it after testing.

On the server:
```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && exit        # then SSH in again
mkdir -p ~/eventhive
```
From your computer:
```bash
scp -i key.pem docker-compose.prod.yml .env.example ubuntu@<EC2-IP>:eventhive/
```
On the server:
```bash
cd ~/eventhive
cp .env.example .env && nano .env            # GHCR_OWNER (lowercase) and DB_PASSWORD
echo '<TOKEN>' | docker login ghcr.io -u <you> --password-stdin   # only if packages are private
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```
Open `http://<EC2-IP>`.

Update after a new push: run `pull` and `up -d` again. Roll back: set `TAG=<older-commit-sha>` in `.env`.

### Kubernetes on EC2 (optional)

Use at least 4 GB RAM. Stop Compose first (`docker compose -f docker-compose.prod.yml down`), install k3s,
and copy the `k8s` folder to the server. Put your username in `k8s/ghcr/kustomization.yaml`.
```bash
curl -sfL https://get.k3s.io | sh -
sudo k3s kubectl create namespace eventhive
sudo k3s kubectl -n eventhive create secret generic db-secret --from-literal=password='pick-a-password'
sudo k3s kubectl apply -k k8s/ghcr
```
Open port 30080 (source "My IP") and visit `http://<EC2-IP>:30080`. Private packages also need:
```bash
sudo k3s kubectl -n eventhive create secret docker-registry ghcr --docker-server=ghcr.io --docker-username=<you> --docker-password=<TOKEN>
sudo k3s kubectl -n eventhive patch serviceaccount default -p '{"imagePullSecrets":[{"name":"ghcr"}]}'
sudo k3s kubectl -n eventhive rollout restart deploy
```

## 5. Automatic deploy (optional)

Finish section 4 (Compose) once by hand. Then in the repository, Settings -> Secrets and variables -> Actions:

| Type | Name | Value |
|---|---|---|
| Variable | `DEPLOY_ENABLED` | `true` |
| Secret | `EC2_HOST` | public IP or DNS |
| Secret | `EC2_USER` | `ubuntu` |
| Secret | `EC2_SSH_KEY` | contents of the `.pem` file |
| Secret | `EC2_KNOWN_HOSTS` | output of `ssh-keyscan <EC2-IP>` |

GitHub's runners do not use your IP, so this needs port 22 reachable from them. For a short test you can open it
to `0.0.0.0/0` with key-only login, then close it. A self-hosted runner on the instance avoids opening it.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/events?q=&category=` | List and search |
| GET/PUT/DELETE | `/api/events/{id}` | Read, update, delete |
| POST | `/api/events` | Create |
| POST | `/api/bookings` | Book 1 to 10 seats |
| GET | `/api/bookings?email=` | History |
| DELETE | `/api/bookings/{id}?email=` | Cancel |

Health: `/actuator/health` on the backend.

## Problems

| Symptom | Fix |
|---|---|
| UI says "Is the backend running?" | Wait about a minute (MySQL is slow on first start), then check `docker compose logs backend` |
| `denied` or `unauthorized` on pull | Package is private: log in, or make it public |
| Access denied for user | The database volume kept the old password: `docker compose down -v` (deletes data) |
| `ImagePullBackOff` | Wrong image name, private package, or image not loaded into kind |
