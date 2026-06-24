# ── Stage 1 : Build Angular ──────────────────────────────────────────────────
FROM node:20-alpine AS frontend
WORKDIR /fe
COPY apps/coskas-fe/coskas-web/package*.json ./
RUN npm ci --ignore-scripts
COPY apps/coskas-fe/coskas-web/ ./
RUN npm run build -- --configuration=production

# ── Stage 2 : Build Spring Boot WAR ──────────────────────────────────────────
FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /be
COPY apps/coskas-be/ ./
# Injecte le dist Angular là où maven-antrun-plugin le cherche
COPY --from=frontend /fe/dist/coskas-web/browser \
     coskas-web/src/main/resources/public/
RUN mvn clean package -DskipTests -pl coskas-web -am

# ── Stage 3 : Runtime Tomcat ──────────────────────────────────────────────────
FROM tomcat:10.1-jdk21-temurin
RUN rm -rf /usr/local/tomcat/webapps/*
COPY --from=backend /be/coskas-web/target/coskas.war \
     /usr/local/tomcat/webapps/ROOT.war
EXPOSE 8080
CMD ["catalina.sh", "run"]
