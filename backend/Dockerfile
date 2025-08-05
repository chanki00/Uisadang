# 1단계: 빌드 스테이지
FROM gradle:8.4-jdk17 AS build

WORKDIR /app

# 필요한 모든 파일 복사
COPY . .

# 빌드 (테스트 제외)
RUN ./gradlew build -x test --no-daemon

# 2단계: 실행 스테이지
FROM eclipse-temurin:17-jdk-alpine

WORKDIR /app

# 고정된 app.jar 복사
COPY --from=build /app/build/libs/app.jar ./app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
