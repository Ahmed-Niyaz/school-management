# ─────────────────────────────────────────────────────────────────────────────
# Acadia — single-image build: React SPA + Spring Boot + in-memory H2.
# Build context must be the repo root:  docker build -t acadia .
# ─────────────────────────────────────────────────────────────────────────────

# ---- Stage 1: build the React frontend ----
FROM node:20 AS frontend
WORKDIR /fe
COPY school-management-frontend/package*.json ./
RUN npm ci
COPY school-management-frontend/ ./
RUN npm run build          # outputs to /fe/dist

# ---- Stage 2: build the Spring Boot jar (bundling the SPA into static/) ----
FROM eclipse-temurin:25-jdk AS backend
WORKDIR /be
COPY school-management-backend/ ./
# Drop the built SPA into Spring's served static resources
COPY --from=frontend /fe/dist/ ./src/main/resources/static/
RUN chmod +x mvnw && ./mvnw -q -DskipTests package

# ---- Stage 3: lightweight runtime ----
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=backend /be/target/*.jar /app/app.jar
EXPOSE 8080
# MaxRAMPercentage keeps the JVM within small (512 MB) free-tier containers.
# PORT is injected by the host (Render/Koyeb); falls back to 8080 locally.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
