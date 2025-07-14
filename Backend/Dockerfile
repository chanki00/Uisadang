# backend/Dockerfile
FROM openjdk:17
WORKDIR /app
COPY target/backend.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
