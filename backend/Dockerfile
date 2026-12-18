FROM maven:3.9-eclipse-temurin-26 AS build
WORKDIR /build
COPY . .
RUN mvn clean package

FROM eclipse-temurin:26-jre
WORKDIR /app
COPY --from=build /build/target/backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar", "--debug"]
