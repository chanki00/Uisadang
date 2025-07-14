-- 데이터베이스 선택
USE mydb;

-- 회원 테이블
CREATE TABLE IF NOT EXISTS member (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    role VARCHAR(20) DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 유언장 테이블
CREATE TABLE IF NOT EXISTS will (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    member_id BIGINT NOT NULL,
    title VARCHAR(100),
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_published BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (member_id) REFERENCES member(id) ON DELETE CASCADE
);

-- 유언 열람자 테이블 (상속인, 친구 등)
CREATE TABLE IF NOT EXISTS viewer (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    will_id BIGINT NOT NULL,
    viewer_name VARCHAR(50),
    viewer_relation VARCHAR(50),
    contact_email VARCHAR(100),
    FOREIGN KEY (will_id) REFERENCES will(id) ON DELETE CASCADE
);

-- 초기 사용자 더미 데이터 (선택)
INSERT INTO member (username, password, email, role)
VALUES ('admin', 'admin1234', 'admin@example.com', 'ADMIN');
