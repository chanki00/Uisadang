package com.ssafy.uisadang.backend;

import com.ssafy.uisadang.backend.service.*;
import org.junit.platform.suite.api.SelectClasses;
import org.junit.platform.suite.api.Suite;

@Suite
@SelectClasses({
        AgendaTest.class,
        DeclarationOfInterestTest.class,
        MeetingTest.class,
        SplitVoteTest.class,
        ProposalTest.class,
        PrequestionTest.class,
        ProxyRelationshipTest.class,
        ProxyTest.class
})
public class ServiceLayerTestSuite {
}
