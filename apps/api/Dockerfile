# ---- Etapa 1: compilar el jar con Maven ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build

# Se copia solo el pom para aprovechar la cache de dependencias.
COPY apps/api/pom.xml ./pom.xml
RUN mvn -B -q dependency:go-offline

COPY apps/api/src ./src
RUN mvn -B -q -DskipTests package

# ---- Etapa 2: imagen final solo con el JRE ----
FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /build/target/*.jar ./app.jar
# Las migraciones viven en db/migrations del repo (no dentro del jar).
COPY db/migrations ./db/migrations

# Flyway en el contenedor: ruta absoluta a las migraciones copiadas.
ENV SPRING_FLYWAY_LOCATIONS=filesystem:/app/db/migrations
# Render inyecta PORT; la app escucha ahí (8080 en local).
ENV SERVER_PORT=8080
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -jar app.jar --server.port=${PORT:-8080}"]
