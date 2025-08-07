package com.ssafy.uisadang.backend;

import com.ssafy.uisadang.backend.service.*;
import com.ssafy.uisadang.backend.service.proxyrelationship.ProxyRelationshipTest;
import org.junit.platform.suite.api.SelectClasses;
import org.junit.platform.suite.api.Suite;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@Suite // 이 클래스가 테스트 묶음임을 나타냅니다.
@SelectClasses({ // 이 묶음에 포함할 테스트 클래스들을 지정합니다.
        AgendaTest.class,
        DeclarationOfInterestTest.class,
        ElectronicProxyTest.class,
        MeetingTest.class,
        SplitVoteTest.class,
        ProposalTest.class,
        PrequestionTest.class,
        NotarizationTest.class,
        ProxyRelationshipTest.class
})
public class ServiceLayerTestSuite {
    // 내용은 비워둡니다. 이 클래스는 단지 컨테이너 역할만 합니다.
}