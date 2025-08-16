package com.ssafy.uisadang.backend;

import com.ssafy.uisadang.backend.service.*;
import org.junit.platform.suite.api.SelectClasses;
import org.junit.platform.suite.api.Suite;

@Suite
@SelectClasses({
        AgendaTest.class,
        RelatedTest.class,
        MeetingTest.class,
        SplitVoteTest.class,
        ProposalTest.class,
        PrequestionTest.class,
        ProxyRelationshipTest.class,
        ProxyTest.class,
        JujuListFileTest.class,
        SpeakingRequestTest.class,
        AdditionalDocumentTest.class
})
public class ServiceLayerTestSuite {
}
