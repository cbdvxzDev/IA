# ── ETAPA 1: Build con Maven ─────────────────────────────
FROM maven:3.9-eclipse-temurin-17 AS builder

WORKDIR /app

# Copia pom.xml primero (mejor caché de dependencias)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copia el código fuente
COPY src ./src

# Compila el proyecto (sin tests para ir más rápido)
RUN mvn package -DskipTests

# ── ETAPA 2: Imagen final ligera ─────────────────────────
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copia el JAR generado
COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]