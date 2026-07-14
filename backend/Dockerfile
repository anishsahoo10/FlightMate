# ── Stage 1: Build with Maven ──────────────────────────────────────────────────
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

# ── Stage 2: Runtime with Tesseract OCR ────────────────────────────────────────
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app

# Install Tesseract OCR + English language data
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
      tesseract-ocr \
      tesseract-ocr-eng \
      libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/target/backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080

# Point app to the Linux Tesseract binary
ENV TESSERACT_PATH=/usr/bin/tesseract

ENTRYPOINT ["java", "-jar", "app.jar"]
