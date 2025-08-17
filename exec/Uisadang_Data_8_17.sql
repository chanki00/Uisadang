--
-- PostgreSQL database dump
--

-- Dumped from database version 15.13 (Debian 15.13-1.pgdg120+1)
-- Dumped by pg_dump version 17.5

-- Started on 2025-08-17 18:10:49

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 949 (class 1247 OID 17522)
-- Name: agendatype; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.agendatype AS ENUM (
    '보통결의',
    '특별결의'
);


ALTER TYPE public.agendatype OWNER TO uisadang;

--
-- TOC entry 952 (class 1247 OID 17530)
-- Name: meetingstatus; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.meetingstatus AS ENUM (
    '예정',
    '완료',
    '진행중'
);


ALTER TYPE public.meetingstatus OWNER TO uisadang;

--
-- TOC entry 892 (class 1247 OID 17115)
-- Name: member_role; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.member_role AS ENUM (
    'ADMIN',
    'USER'
);


ALTER TYPE public.member_role OWNER TO uisadang;

--
-- TOC entry 937 (class 1247 OID 17436)
-- Name: prequestion_status; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.prequestion_status AS ENUM (
    '대기',
    '승인',
    '반려'
);


ALTER TYPE public.prequestion_status OWNER TO uisadang;

--
-- TOC entry 958 (class 1247 OID 17548)
-- Name: prequestionstatus; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.prequestionstatus AS ENUM (
    '대기',
    '반려',
    '승인'
);


ALTER TYPE public.prequestionstatus OWNER TO uisadang;

--
-- TOC entry 931 (class 1247 OID 17409)
-- Name: proposal_status; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.proposal_status AS ENUM (
    '대기',
    '승인',
    '반려'
);


ALTER TYPE public.proposal_status OWNER TO uisadang;

--
-- TOC entry 961 (class 1247 OID 17558)
-- Name: proposalstatus; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.proposalstatus AS ENUM (
    '대기',
    '반려',
    '승인'
);


ALTER TYPE public.proposalstatus OWNER TO uisadang;

--
-- TOC entry 898 (class 1247 OID 17142)
-- Name: proxy_status; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.proxy_status AS ENUM (
    '대기',
    '승인',
    '반려'
);


ALTER TYPE public.proxy_status OWNER TO uisadang;

--
-- TOC entry 901 (class 1247 OID 17150)
-- Name: proxy_type; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.proxy_type AS ENUM (
    '공증',
    '일반'
);


ALTER TYPE public.proxy_type OWNER TO uisadang;

--
-- TOC entry 967 (class 1247 OID 17576)
-- Name: proxystatus; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.proxystatus AS ENUM (
    '대기',
    '반려',
    '승인'
);


ALTER TYPE public.proxystatus OWNER TO uisadang;

--
-- TOC entry 964 (class 1247 OID 17568)
-- Name: proxytype; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.proxytype AS ENUM (
    '공증',
    '일반'
);


ALTER TYPE public.proxytype OWNER TO uisadang;

--
-- TOC entry 925 (class 1247 OID 17374)
-- Name: speaking_status; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.speaking_status AS ENUM (
    '대기',
    '승인',
    '거부',
    '종료'
);


ALTER TYPE public.speaking_status OWNER TO uisadang;

--
-- TOC entry 970 (class 1247 OID 17586)
-- Name: speakingstatus; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.speakingstatus AS ENUM (
    '거부',
    '대기',
    '승인',
    '종료'
);


ALTER TYPE public.speakingstatus OWNER TO uisadang;

--
-- TOC entry 886 (class 1247 OID 16893)
-- Name: split_vote_status; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.split_vote_status AS ENUM (
    '대기',
    '승인',
    '반려'
);


ALTER TYPE public.split_vote_status OWNER TO uisadang;

--
-- TOC entry 973 (class 1247 OID 17598)
-- Name: splitvotestatus; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.splitvotestatus AS ENUM (
    '대기',
    '반려',
    '승인'
);


ALTER TYPE public.splitvotestatus OWNER TO uisadang;

--
-- TOC entry 868 (class 1247 OID 16463)
-- Name: status; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.status AS ENUM (
    '예정',
    '진행중',
    '완료'
);


ALTER TYPE public.status OWNER TO uisadang;

--
-- TOC entry 871 (class 1247 OID 16615)
-- Name: type; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.type AS ENUM (
    '보통결의',
    '특별결의'
);


ALTER TYPE public.type OWNER TO uisadang;

--
-- TOC entry 955 (class 1247 OID 17540)
-- Name: userrole; Type: TYPE; Schema: public; Owner: uisadang
--

CREATE TYPE public.userrole AS ENUM (
    'ADMIN',
    'USER'
);


ALTER TYPE public.userrole OWNER TO uisadang;

--
-- TOC entry 3346 (class 2605 OID 17528)
-- Name: CAST (public.agendatype AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.agendatype AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3347 (class 2605 OID 17538)
-- Name: CAST (public.meetingstatus AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.meetingstatus AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3349 (class 2605 OID 17556)
-- Name: CAST (public.prequestionstatus AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.prequestionstatus AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3350 (class 2605 OID 17566)
-- Name: CAST (public.proposalstatus AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.proposalstatus AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3352 (class 2605 OID 17584)
-- Name: CAST (public.proxystatus AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.proxystatus AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3351 (class 2605 OID 17574)
-- Name: CAST (public.proxytype AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.proxytype AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3353 (class 2605 OID 17596)
-- Name: CAST (public.speakingstatus AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.speakingstatus AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3354 (class 2605 OID 17606)
-- Name: CAST (public.splitvotestatus AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.splitvotestatus AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3348 (class 2605 OID 17546)
-- Name: CAST (public.userrole AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.userrole AS character varying) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3258 (class 2605 OID 17527)
-- Name: CAST (character varying AS public.agendatype); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.agendatype) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3259 (class 2605 OID 17537)
-- Name: CAST (character varying AS public.meetingstatus); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.meetingstatus) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3261 (class 2605 OID 17555)
-- Name: CAST (character varying AS public.prequestionstatus); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.prequestionstatus) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3262 (class 2605 OID 17565)
-- Name: CAST (character varying AS public.proposalstatus); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.proposalstatus) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3264 (class 2605 OID 17583)
-- Name: CAST (character varying AS public.proxystatus); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.proxystatus) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3263 (class 2605 OID 17573)
-- Name: CAST (character varying AS public.proxytype); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.proxytype) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3265 (class 2605 OID 17595)
-- Name: CAST (character varying AS public.speakingstatus); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.speakingstatus) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3266 (class 2605 OID 17605)
-- Name: CAST (character varying AS public.splitvotestatus); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.splitvotestatus) WITH INOUT AS IMPLICIT;


--
-- TOC entry 3260 (class 2605 OID 17545)
-- Name: CAST (character varying AS public.userrole); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.userrole) WITH INOUT AS IMPLICIT;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 245 (class 1259 OID 18245)
-- Name: additional_documents; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.additional_documents (
    id integer NOT NULL,
    meeting_id bigint NOT NULL,
    member_id bigint NOT NULL,
    file_name character varying(255),
    file_path character varying(2048),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.additional_documents OWNER TO uisadang;

--
-- TOC entry 244 (class 1259 OID 18244)
-- Name: additional_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.additional_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.additional_documents_id_seq OWNER TO uisadang;

--
-- TOC entry 3640 (class 0 OID 0)
-- Dependencies: 244
-- Name: additional_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.additional_documents_id_seq OWNED BY public.additional_documents.id;


--
-- TOC entry 217 (class 1259 OID 16730)
-- Name: agenda; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.agenda (
    id bigint NOT NULL,
    meeting_id bigint,
    title character varying(255) NOT NULL,
    description text,
    type public.type NOT NULL,
    total_stocks bigint
);


ALTER TABLE public.agenda OWNER TO uisadang;

--
-- TOC entry 216 (class 1259 OID 16729)
-- Name: agenda_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.agenda_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.agenda_id_seq OWNER TO uisadang;

--
-- TOC entry 3641 (class 0 OID 0)
-- Dependencies: 216
-- Name: agenda_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.agenda_id_seq OWNED BY public.agenda.id;


--
-- TOC entry 219 (class 1259 OID 16843)
-- Name: agenda_juju; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.agenda_juju (
    member_id bigint NOT NULL,
    meeting_id bigint NOT NULL,
    agenda_id bigint NOT NULL,
    juju_num character varying(255),
    stocks bigint,
    voting bigint,
    split_vote_yn boolean,
    voted_yn boolean
);


ALTER TABLE public.agenda_juju OWNER TO uisadang;

--
-- TOC entry 234 (class 1259 OID 17356)
-- Name: juju_list; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.juju_list (
    id bigint NOT NULL,
    juju_num character varying(255),
    juju_list_file_id bigint,
    meeting_id bigint,
    juju_name character varying(255),
    stocks bigint,
    stock_type character varying(255)
);


ALTER TABLE public.juju_list OWNER TO uisadang;

--
-- TOC entry 229 (class 1259 OID 17260)
-- Name: juju_list_file; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.juju_list_file (
    id bigint NOT NULL,
    meeting_id bigint NOT NULL,
    submitter_id bigint NOT NULL,
    file_name character varying(255) NOT NULL,
    file_path character varying(2048) NOT NULL
);


ALTER TABLE public.juju_list_file OWNER TO uisadang;

--
-- TOC entry 228 (class 1259 OID 17259)
-- Name: juju_list_file_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.juju_list_file_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.juju_list_file_id_seq OWNER TO uisadang;

--
-- TOC entry 3642 (class 0 OID 0)
-- Dependencies: 228
-- Name: juju_list_file_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.juju_list_file_id_seq OWNED BY public.juju_list_file.id;


--
-- TOC entry 233 (class 1259 OID 17355)
-- Name: juju_list_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.juju_list_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.juju_list_id_seq OWNER TO uisadang;

--
-- TOC entry 3643 (class 0 OID 0)
-- Dependencies: 233
-- Name: juju_list_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.juju_list_id_seq OWNED BY public.juju_list.id;


--
-- TOC entry 218 (class 1259 OID 16788)
-- Name: meeting_juju; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.meeting_juju (
    member_id bigint NOT NULL,
    meeting_id bigint NOT NULL,
    juju_num character varying(255),
    stocks bigint,
    voting bigint,
    voice boolean,
    name character varying(255)
);


ALTER TABLE public.meeting_juju OWNER TO uisadang;

--
-- TOC entry 215 (class 1259 OID 16664)
-- Name: meetings; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.meetings (
    id bigint NOT NULL,
    title character varying(255) NOT NULL,
    company_name character varying(255),
    description text,
    is_offline boolean NOT NULL,
    location character varying(255),
    is_public boolean NOT NULL,
    status public.status DEFAULT '예정'::public.status NOT NULL,
    total_stocks bigint,
    video_url character varying(2048),
    host_id bigint,
    datetime timestamp without time zone NOT NULL
);


ALTER TABLE public.meetings OWNER TO uisadang;

--
-- TOC entry 214 (class 1259 OID 16663)
-- Name: meetings_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.meetings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.meetings_id_seq OWNER TO uisadang;

--
-- TOC entry 3644 (class 0 OID 0)
-- Dependencies: 214
-- Name: meetings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.meetings_id_seq OWNED BY public.meetings.id;


--
-- TOC entry 222 (class 1259 OID 17131)
-- Name: members; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.members (
    id bigint NOT NULL,
    uuid character varying(255),
    name character varying(255) NOT NULL,
    email character varying(255),
    provider character varying(255),
    role public.member_role DEFAULT 'USER'::public.member_role NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.members OWNER TO uisadang;

--
-- TOC entry 221 (class 1259 OID 17130)
-- Name: members_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.members_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.members_id_seq OWNER TO uisadang;

--
-- TOC entry 3645 (class 0 OID 0)
-- Dependencies: 221
-- Name: members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.members_id_seq OWNED BY public.members.id;


--
-- TOC entry 240 (class 1259 OID 17444)
-- Name: prequestion; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.prequestion (
    id bigint NOT NULL,
    meeting_id bigint NOT NULL,
    submitter_id bigint NOT NULL,
    juju_num character varying(255),
    question_title character varying(255) NOT NULL,
    question_content text,
    file_name character varying(255),
    file_path character varying(255),
    status public.prequestion_status DEFAULT '대기'::public.prequestion_status NOT NULL,
    reject_reason text
);


ALTER TABLE public.prequestion OWNER TO uisadang;

--
-- TOC entry 239 (class 1259 OID 17443)
-- Name: prequestion_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.prequestion_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prequestion_id_seq OWNER TO uisadang;

--
-- TOC entry 3646 (class 0 OID 0)
-- Dependencies: 239
-- Name: prequestion_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.prequestion_id_seq OWNED BY public.prequestion.id;


--
-- TOC entry 238 (class 1259 OID 17416)
-- Name: proposal; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.proposal (
    id bigint NOT NULL,
    meeting_id bigint NOT NULL,
    proposer_id bigint NOT NULL,
    juju_num character varying(100),
    proposal_title character varying(255) NOT NULL,
    proposal_summary text,
    file_name character varying(255),
    file_path character varying(255),
    status public.proposal_status DEFAULT '대기'::public.proposal_status NOT NULL,
    reject_reason text
);


ALTER TABLE public.proposal OWNER TO uisadang;

--
-- TOC entry 237 (class 1259 OID 17415)
-- Name: proposal_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.proposal_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proposal_id_seq OWNER TO uisadang;

--
-- TOC entry 3647 (class 0 OID 0)
-- Dependencies: 237
-- Name: proposal_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.proposal_id_seq OWNED BY public.proposal.id;


--
-- TOC entry 224 (class 1259 OID 17156)
-- Name: proxy; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.proxy (
    id bigint NOT NULL,
    meeting_id bigint,
    member_id bigint,
    juju_num character varying(100),
    nationality character varying(100),
    notary_office character varying(100),
    delegated_stocks bigint,
    proxy_type public.proxy_type NOT NULL,
    status public.proxy_status DEFAULT '대기'::public.proxy_status NOT NULL,
    rejection_reason text,
    submitted_at timestamp without time zone NOT NULL,
    approved_at timestamp without time zone,
    file_name character varying(255),
    file_path character varying(2048)
);


ALTER TABLE public.proxy OWNER TO uisadang;

--
-- TOC entry 223 (class 1259 OID 17155)
-- Name: proxy_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.proxy_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proxy_id_seq OWNER TO uisadang;

--
-- TOC entry 3648 (class 0 OID 0)
-- Dependencies: 223
-- Name: proxy_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.proxy_id_seq OWNED BY public.proxy.id;


--
-- TOC entry 225 (class 1259 OID 17176)
-- Name: proxy_relationships; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.proxy_relationships (
    proxy_id bigint NOT NULL,
    delegated_stocks bigint,
    juju_num character varying(255)
);


ALTER TABLE public.proxy_relationships OWNER TO uisadang;

--
-- TOC entry 227 (class 1259 OID 17235)
-- Name: related; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.related (
    id bigint NOT NULL,
    agenda_id bigint NOT NULL,
    meeting_id bigint NOT NULL,
    submitter_id bigint NOT NULL,
    juju_num character varying(100) NOT NULL,
    reason text,
    file_name character varying(255),
    file_path character varying(255)
);


ALTER TABLE public.related OWNER TO uisadang;

--
-- TOC entry 226 (class 1259 OID 17234)
-- Name: related_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.related_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.related_id_seq OWNER TO uisadang;

--
-- TOC entry 3649 (class 0 OID 0)
-- Dependencies: 226
-- Name: related_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.related_id_seq OWNED BY public.related.id;


--
-- TOC entry 232 (class 1259 OID 17344)
-- Name: related_juju; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.related_juju (
    related_id bigint NOT NULL,
    juju_num character varying(255)
);


ALTER TABLE public.related_juju OWNER TO uisadang;

--
-- TOC entry 236 (class 1259 OID 17384)
-- Name: speaking_requests; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.speaking_requests (
    id bigint NOT NULL,
    meeting_id bigint NOT NULL,
    member_id bigint NOT NULL,
    status character varying(10) DEFAULT '대기'::character varying NOT NULL,
    requested_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    approved_at timestamp without time zone,
    finished_at timestamp without time zone,
    CONSTRAINT speaking_requests_status_check CHECK (((status)::text = ANY ((ARRAY['대기'::character varying, '승인'::character varying, '거부'::character varying, '종료'::character varying])::text[])))
);


ALTER TABLE public.speaking_requests OWNER TO uisadang;

--
-- TOC entry 235 (class 1259 OID 17383)
-- Name: speaking_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.speaking_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.speaking_requests_id_seq OWNER TO uisadang;

--
-- TOC entry 3650 (class 0 OID 0)
-- Dependencies: 235
-- Name: speaking_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.speaking_requests_id_seq OWNED BY public.speaking_requests.id;


--
-- TOC entry 231 (class 1259 OID 17320)
-- Name: split_vote; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.split_vote (
    id bigint NOT NULL,
    agenda_id bigint NOT NULL,
    meeting_id bigint NOT NULL,
    requester_id bigint NOT NULL,
    juju_num character varying(100) NOT NULL,
    stocks bigint,
    status public.split_vote_status DEFAULT '대기'::public.split_vote_status,
    rejection_reason text,
    requested_at timestamp without time zone,
    approved_at timestamp without time zone,
    file_name character varying(255),
    file_path character varying(255)
);


ALTER TABLE public.split_vote OWNER TO uisadang;

--
-- TOC entry 230 (class 1259 OID 17319)
-- Name: split_vote_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.split_vote_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.split_vote_id_seq OWNER TO uisadang;

--
-- TOC entry 3651 (class 0 OID 0)
-- Dependencies: 230
-- Name: split_vote_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.split_vote_id_seq OWNED BY public.split_vote.id;


--
-- TOC entry 220 (class 1259 OID 17098)
-- Name: split_vote_relationships; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.split_vote_relationships (
    split_vote_id bigint NOT NULL,
    juju_num character varying(255)
);


ALTER TABLE public.split_vote_relationships OWNER TO uisadang;

--
-- TOC entry 242 (class 1259 OID 17477)
-- Name: vote; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.vote (
    id integer NOT NULL,
    meeting_id bigint,
    agenda_id bigint,
    member_id bigint,
    approval bigint DEFAULT 0 NOT NULL,
    opposite bigint DEFAULT 0 NOT NULL,
    abstain bigint DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.vote OWNER TO uisadang;

--
-- TOC entry 241 (class 1259 OID 17476)
-- Name: vote_id_seq; Type: SEQUENCE; Schema: public; Owner: uisadang
--

CREATE SEQUENCE public.vote_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.vote_id_seq OWNER TO uisadang;

--
-- TOC entry 3652 (class 0 OID 0)
-- Dependencies: 241
-- Name: vote_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: uisadang
--

ALTER SEQUENCE public.vote_id_seq OWNED BY public.vote.id;


--
-- TOC entry 243 (class 1259 OID 17505)
-- Name: vote_result; Type: TABLE; Schema: public; Owner: uisadang
--

CREATE TABLE public.vote_result (
    agenda_id bigint NOT NULL,
    approval bigint DEFAULT 0 NOT NULL,
    opposite bigint DEFAULT 0 NOT NULL,
    abstain bigint DEFAULT 0 NOT NULL,
    quorum bigint DEFAULT 0 NOT NULL,
    attend_stocks bigint DEFAULT 0 NOT NULL,
    vote_stocks bigint DEFAULT 0 NOT NULL
);


ALTER TABLE public.vote_result OWNER TO uisadang;

--
-- TOC entry 3386 (class 2604 OID 18248)
-- Name: additional_documents id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.additional_documents ALTER COLUMN id SET DEFAULT nextval('public.additional_documents_id_seq'::regclass);


--
-- TOC entry 3357 (class 2604 OID 17607)
-- Name: agenda id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.agenda ALTER COLUMN id SET DEFAULT nextval('public.agenda_id_seq'::regclass);


--
-- TOC entry 3367 (class 2604 OID 17636)
-- Name: juju_list id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.juju_list ALTER COLUMN id SET DEFAULT nextval('public.juju_list_id_seq'::regclass);


--
-- TOC entry 3364 (class 2604 OID 17645)
-- Name: juju_list_file id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.juju_list_file ALTER COLUMN id SET DEFAULT nextval('public.juju_list_file_id_seq'::regclass);


--
-- TOC entry 3355 (class 2604 OID 17661)
-- Name: meetings id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.meetings ALTER COLUMN id SET DEFAULT nextval('public.meetings_id_seq'::regclass);


--
-- TOC entry 3358 (class 2604 OID 17720)
-- Name: members id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.members ALTER COLUMN id SET DEFAULT nextval('public.members_id_seq'::regclass);


--
-- TOC entry 3373 (class 2604 OID 17767)
-- Name: prequestion id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.prequestion ALTER COLUMN id SET DEFAULT nextval('public.prequestion_id_seq'::regclass);


--
-- TOC entry 3371 (class 2604 OID 17776)
-- Name: proposal id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proposal ALTER COLUMN id SET DEFAULT nextval('public.proposal_id_seq'::regclass);


--
-- TOC entry 3361 (class 2604 OID 17785)
-- Name: proxy id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proxy ALTER COLUMN id SET DEFAULT nextval('public.proxy_id_seq'::regclass);


--
-- TOC entry 3363 (class 2604 OID 17799)
-- Name: related id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.related ALTER COLUMN id SET DEFAULT nextval('public.related_id_seq'::regclass);


--
-- TOC entry 3368 (class 2604 OID 17813)
-- Name: speaking_requests id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.speaking_requests ALTER COLUMN id SET DEFAULT nextval('public.speaking_requests_id_seq'::regclass);


--
-- TOC entry 3365 (class 2604 OID 17820)
-- Name: split_vote id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.split_vote ALTER COLUMN id SET DEFAULT nextval('public.split_vote_id_seq'::regclass);


--
-- TOC entry 3375 (class 2604 OID 17480)
-- Name: vote id; Type: DEFAULT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.vote ALTER COLUMN id SET DEFAULT nextval('public.vote_id_seq'::regclass);


--
-- TOC entry 3634 (class 0 OID 18245)
-- Dependencies: 245
-- Data for Name: additional_documents; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.additional_documents (id, meeting_id, member_id, file_name, file_path, created_at) FROM stdin;
\.


--
-- TOC entry 3606 (class 0 OID 16730)
-- Dependencies: 217
-- Data for Name: agenda; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.agenda (id, meeting_id, title, description, type, total_stocks) FROM stdin;
4	2	제1호 의안: 제76기 재무제표 및 연결재무제표 승인의 건	연결 및 별도 재무제표 승인과 배당 결의	보통결의	0
5	2	제2호 의안: 정관 일부 변경의 건	사업 다각화를 위한 사업 목적 추가	특별결의	0
6	2	제3호 의안: 사외이사 박도윤 선임의 건	임기 만료에 따른 신규 사외이사 선임	보통결의	0
7	3	제1호 의안: 제3기 재무제표 승인의 건	별도재무제표 및 연결재무제표 승인	보통결의	0
8	3	제2호 의안: 감사위원회 위원이 되는 사외이사 최지우 선임의 건	감사위원회 위원 1명 선임	보통결의	0
9	3	제3호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 150억원 승인	보통결의	0
10	4	제1호 의안: 제57기 재무제표 승인 및 이익배당(안)	주당 배당금 11,400원 현금배당 결의	보통결의	0
11	4	제2호 의안: 사내이사 정하준 선임의 건	신규 사내이사 1명 선임	보통결의	0
12	4	제3호 의안: 정관 일부 변경의 건	전자주주총회 도입 근거 마련	특별결의	0
13	5	제1호 의안: 제56기 재무제표 승인의 건	재무상태표, 포괄손익계산서 등 승인	보통결의	0
14	5	제2호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 130억원 승인	보통결의	0
15	5	제3호 의안: 사외이사 윤서아 선임의 건	임기 2년의 사외이사 1명 선임	보통결의	0
16	6	제1호 의안: 제29기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
17	6	제2호 의안: 주식매수선택권 부여 승인의 건	핵심인재 대상 주식매수선택권 부여	특별결의	0
18	6	제3호 의안: 이사 퇴직금 지급 규정 개정의 건	임원 퇴직금 지급 규정 개정	보통결의	0
19	7	제1호 의안: 제25기 재무제표 승인의 건	재무제표 및 연결재무제표 승인	보통결의	0
20	7	제2호 의안: 사외이사인 감사위원회 위원 강시우 선임의 건	감사위원회 위원 분리선출	보통결의	0
21	7	제3호 의안: 정관 일부 변경의 건	본점 소재지 변경에 따른 정관 개정	특별결의	0
22	8	제1호 의안: 제80기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
23	8	제2호 의안: 사내이사 한지민 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
24	8	제3호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 80억원 승인	보통결의	0
25	9	제1호 의안: 제16기 재무제표 승인 및 배당 결의의 건	주당 배당금 3,100원 확정	보통결의	0
26	9	제2호 의안: 정관 일부 변경의 건	외국인 사외이사 선임 근거 마련	특별결의	0
27	9	제3호 의안: 사외이사 오은우 선임의 건	신임 사외이사 1명 선임	보통결의	0
28	10	제1호 의안: 제23기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
29	10	제2호 의안: 사외이사 서예은 선임의 건	임기 만료에 따른 사외이사 재선임	보통결의	0
30	10	제3호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 100억원 승인	보통결의	0
32	11	제2호 의안: 사내이사 임지훈 선임의 건	임기 3년의 사내이사 1명 신규 선임	보통결의	0
33	11	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 95억원 승인	보통결의	0
34	12	제1호 의안: 제23기 재무제표 승인 및 배당 결의의 건	주당 배당금 2,500원 현금배당 결의	보통결의	0
35	12	제2호 의안: 사외이사인 감사위원회 위원 송하윤 선임의 건	감사위원회 위원 1명 분리선출	보통결의	0
36	12	제3호 의안: 정관 일부 변경의 건	ESG 위원회 설치 및 운영 규정 신설	특별결의	0
37	13	제1호 의안: 제33기 재무제표 승인의 건	연결재무제표 및 별도재무제표 승인	보통결의	0
38	13	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 180억원 승인	보통결의	0
39	13	제3호 의안: 사내이사 전준서 선임의 건	임기만료에 따른 사내이사 1명 재선임	보통결의	0
40	14	제1호 의안: 제59기 재무제표 승인 및 배당 결의의 건	보통주 주당 2,550원 배당 결의	보통결의	0
41	14	제2호 의안: 정관 일부 변경의 건	중간배당 관련 조항 신설	특별결의	0
42	14	제3호 의안: 사외이사 장서아 선임의 건	임기 2년의 사외이사 1명 신규 선임	보통결의	0
43	15	제1호 의안: 제47기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
44	15	제2호 의안: 감사위원회 위원 윤지안 선임의 건	감사위원회 위원 1명 선임	보통결의	0
45	15	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 70억원 승인	보통결의	0
46	16	제1호 의안: 제22기 재무제표 승인의 건	별도재무제표 및 연결재무제표 승인	보통결의	0
47	16	제2호 의안: 사내이사 한지훈 선임의 건	신규 사내이사 1명 선임	보통결의	0
48	16	제3호 의안: 정관 일부 변경의 건	주식매수선택권 부여 근거 조항 개정	특별결의	0
49	17	제1호 의안: 제40기 재무제표 승인 및 배당 결의의 건	주당 배당금 3,400원 현금배당 결의	보통결의	0
50	17	제2호 의안: 사외이사 김도현 선임의 건	임기 만료에 따른 사외이사 1명 재선임	보통결의	0
51	17	제3호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 120억원 승인	보통결의	0
2	1	제2호 의안: 이사 선임의 건	사내이사 김민준, 사외이사 이서연 후보 선임	보통결의	\N
3	1	제3호 의안: 이사 보수한도 승인의 건	이사 보수한도 480억원 승인	보통결의	\N
31	11	제1호 의안: 제54기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	100000
52	18	제1호 의안: 제42기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
53	18	제2호 의안: 정관 일부 변경의 건	본점 소재지 변경	특별결의	0
54	18	제3호 의안: 사내이사 박선우 선임의 건	신규 사내이사 1명 선임	보통결의	0
55	19	제1호 의안: 제17기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
56	19	제2호 의안: 사외이사인 감사위원회 위원 최수아 선임의 건	감사위원회 위원 분리선출	보통결의	0
57	19	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 55억원 승인	보통결의	0
58	20	제1호 의안: 제13기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
59	20	제2호 의안: 사내이사 이지안 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
60	20	제3호 의안: 정관 일부 변경의 건	사업 목적에 온라인 커머스 추가	특별결의	0
61	21	제1호 의안: 제62기 재무제표 승인 및 배당 결의의 건	주당 배당금 750원 현금배당 결의	보통결의	0
62	21	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 75억원 승인	보통결의	0
63	21	제3호 의안: 사외이사 강민재 선임의 건	임기 만료에 따른 사외이사 재선임	보통결의	0
64	22	제1호 의안: 제48기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
65	22	제2호 의안: 정관 일부 변경의 건	사채 발행 한도 증액	특별결의	0
66	22	제3호 의안: 사내이사 조성민 선임의 건	신규 사내이사 1명 선임	보통결의	0
67	23	제1호 의안: 제20기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
68	23	제2호 의안: 사외이사인 감사위원회 위원 백지영 선임의 건	감사위원회 위원 1명 분리선출	보통결의	0
69	23	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 30억원 승인	보통결의	0
70	24	제1호 의안: 제48기 재무제표 승인 및 배당 결의의 건	주당 배당금 2,600원 현금배당 결의	보통결의	0
71	24	제2호 의안: 사내이사 유하진 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
72	24	제3호 의안: 정관 일부 변경의 건	회사의 공고 방법 변경	특별결의	0
73	25	제1호 의안: 제63기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
74	25	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 25억원 승인	보통결의	0
75	25	제3호 의안: 사외이사 문채원 선임의 건	임기 2년의 신규 사외이사 선임	보통결의	0
76	26	제1호 의안: 제12기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
77	26	제2호 의안: 주식매수선택권 부여 승인의 건	우수 임직원 대상 주식매수선택권 부여	특별결의	0
78	26	제3호 의안: 사내이사 허윤진 선임의 건	임기 만료에 따른 사내이사 재선임	보통결의	0
79	27	제1호 의안: 제2기 재무제표 승인 및 배당 결의의 건	창사 첫 배당 실시의 건	보통결의	0
80	27	제2호 의안: 정관 일부 변경의 건	이사회 내 위원회 구성 변경	특별결의	0
81	27	제3호 의안: 사외이사 정재현 선임의 건	임기 2년의 사외이사 1명 신규 선임	보통결의	0
82	28	제1호 의안: 제61기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
83	28	제2호 의안: 사외이사인 감사위원회 위원 나유정 선임의 건	감사위원회 위원 1명 분리선출	보통결의	0
84	28	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 45억원 승인	보통결의	0
85	29	제1호 의안: 제24기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
86	29	제2호 의안: 사내이사 류지민 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
87	29	제3호 의안: 정관 일부 변경의 건	본점 이전 승인의 건	특별결의	0
88	30	제1호 의안: 제25기 재무제표 승인 및 배당 결의의 건	주당 배당금 1,200원 현금배당 결의	보통결의	0
89	30	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 200억원 승인	보통결의	0
90	30	제3호 의안: 사외이사 신동현 선임의 건	임기 만료에 따른 사외이사 재선임	보통결의	0
91	31	제1호 의안: 제48기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
92	31	제2호 의안: 정관 일부 변경의 건	감사위원회 위원 자격 요건 강화	특별결의	0
93	31	제3호 의안: 사내이사 황현진 선임의 건	신규 사내이사 1명 선임	보통결의	0
94	32	제1호 의안: 제47기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
95	32	제2호 의안: 사외이사인 감사위원회 위원 안유진 선임의 건	감사위원회 위원 1명 분리선출	보통결의	0
96	32	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 40억원 승인	보통결의	0
97	33	제1호 의안: 제17기 재무제표 승인 및 배당 결의의 건	주당 배당금 1,000원 현금배당 결의	보통결의	0
98	33	제2호 의안: 사내이사 차은우 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
99	33	제3호 의안: 정관 일부 변경의 건	자본금 감소 승인의 건	특별결의	0
100	34	제1호 의안: 제27기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
101	34	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 85억원 승인	보통결의	0
102	34	제3호 의안: 사외이사 김채원 선임의 건	임기 만료에 따른 사외이사 재선임	보통결의	0
103	35	제1호 의안: 제18기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
104	35	제2호 의안: 정관 일부 변경의 건	이사의 수 변경	특별결의	0
105	35	제3호 의안: 사내이사 송강 선임의 건	신규 사내이사 1명 선임	보통결의	0
106	36	제1호 의안: 제23기 재무제표 승인 및 배당 결의의 건	주당 배당금 4,000원 현금배당 결의	보통결의	0
107	36	제2호 의안: 사외이사인 감사위원회 위원 배수지 선임의 건	감사위원회 위원 1명 분리선출	보통결의	0
108	36	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 90억원 승인	보통결의	0
109	37	제1호 의안: 제53기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
110	37	제2호 의안: 사내이사 문빈 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
111	37	제3호 의안: 정관 일부 변경의 건	회사 분할 계획서 승인의 건	특별결의	0
112	38	제1호 의안: 제41기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
113	38	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 35억원 승인	보통결의	0
114	38	제3호 의안: 사외이사 임윤아 선임의 건	임기 만료에 따른 사외이사 재선임	보통결의	0
115	39	제1호 의안: 제50기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
116	39	제2호 의안: 정관 일부 변경의 건	스톡옵션 부여 대상 확대	특별결의	0
117	39	제3호 의안: 사내이사 이준호 선임의 건	신규 사내이사 1명 선임	보통결의	0
118	40	제1호 의안: 제71기 재무제표 승인 및 배당 결의의 건	주당 배당금 1,000원 현금배당 결의	보통결의	0
119	40	제2호 의안: 사외이사인 감사위원회 위원 김세정 선임의 건	감사위원회 위원 1명 분리선출	보통결의	0
120	40	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 50억원 승인	보통결의	0
121	41	제1호 의안: 제41기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
122	41	제2호 의안: 사내이사 육성재 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
123	41	제3호 의안: 정관 일부 변경의 건	사외이사 자격 요건 변경	특별결의	0
124	42	제1호 의안: 제13기 재무제표 승인 및 배당 결의의 건	주당 배당금 500원 현금배당 결의	보통결의	0
125	42	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 110억원 승인	보통결의	0
126	42	제3호 의안: 사외이사 박은빈 선임의 건	임기 만료에 따른 사외이사 재선임	보통결의	0
127	43	제1호 의안: 제7기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
128	43	제2호 의안: 정관 일부 변경의 건	합병 계약서 승인의 건	특별결의	0
129	43	제3호 의안: 사내이사 로운 선임의 건	신규 사내이사 1명 선임	보통결의	0
130	44	제1호 의안: 제19기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
131	44	제2호 의안: 사외이사인 감사위원회 위원 김고은 선임의 건	감사위원회 위원 1명 분리선출	보통결의	0
132	44	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 250억원 승인	보통결의	0
133	45	제1호 의안: 제17기 재무제표 승인 및 배당 결의의 건	주당 배당금 600원 현금배당 결의	보통결의	0
134	45	제2호 의안: 사내이사 서강준 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
135	45	제3호 의안: 정관 일부 변경의 건	자기주식 소각 승인의 건	특별결의	0
136	46	제1호 의안: 제51기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
137	46	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 40억원 승인	보통결의	0
138	46	제3호 의안: 사외이사 이성경 선임의 건	임기 만료에 따른 사외이사 재선임	보통결의	0
139	47	제1호 의안: 제22기 재무제표 승인의 건	이익잉여금처분계산서 포함 재무제표 승인	보통결의	0
140	47	제2호 의안: 정관 일부 변경의 건	의결권 대리행사 권유에 관한 규정 개정	특별결의	0
141	47	제3호 의안: 사내이사 남주혁 선임의 건	신규 사내이사 1명 선임	보통결의	0
142	48	제1호 의안: 제53기 재무제표 승인 및 배당 결의의 건	주당 배당금 1,300원 현금배당 결의	보통결의	0
143	48	제2호 의안: 사외이사인 감사위원회 위원 고민시 선임의 건	감사위원회 위원 1명 분리선출	보통결의	0
144	48	제3호 의안: 이사 보수한도 승인의 건	2025년도 이사 보수한도 60억원 승인	보통결의	0
145	49	제1호 의안: 제13기 재무제표 승인의 건	별도 및 연결 재무제표 승인	보통결의	0
146	49	제2호 의안: 사내이사 이도현 선임의 건	임기 3년의 사내이사 1명 선임	보통결의	0
147	49	제3호 의안: 정관 일부 변경의 건	주식 분할 승인의 건	특별결의	0
148	50	제1호 의안: 제11기 재무제표 승인 및 배당 결의의 건	주당 배당금 850원 현금배당 결의	보통결의	0
149	50	제2호 의안: 이사 보수한도 승인의 건	이사 보수 총액 한도 30억원 승인	보통결의	0
150	50	제3호 의안: 사외이사 고윤정 선임의 건	임기 만료에 따른 사외이사 재선임	보통결의	0
151	51	이거 좋아요?	이거 좋으면 찬성	보통결의	0
152	51	1등 할듯	1등 할 것 같으면 찬성	특별결의	0
246	282	테스트80	테스트80	보통결의	\N
239	279	제1호 안건: 재무제표 승인의 건	회사의 재무 건전성을 확인하고 미래 투자 방향을 결정하는 중요한 안건입니다.	보통결의	288771
241	279	제3호 안건: 사회이사 곽승준 선임의 건	사회적 책임 및 투명한 경영을 위한 독립적인 사회이사를 선임하는 안건입니다.	보통결의	281447
242	279	제4호 안건: 감사위원 신승용 선임의 건	회계 투명성과 내부 통제를 강화할 감사위원을 선임하여 주주 가치를 보호하는 데 기여합니다.	보통결의	282241
1	1	제1호 의안: 제55기 재무제표 승인의 건	대차대조표, 손익계산서 및 이익잉여금처분계산서 등 승인	보통결의	\N
240	279	제2호 안건: 대표이사 손영재 선임의 건	회사의 비전과 경영 전략을 이끌어 나갈 새로운 대표이사를 선임하는 절차입니다.	보통결의	283779
245	281	테스트72	테스트70	특별결의	\N
244	281	테스트70-1	테스트70	보통결의	0
175	102	선임 이사의 건	선임 이사의 건	보통결의	\N
\.


--
-- TOC entry 3608 (class 0 OID 16843)
-- Dependencies: 219
-- Data for Name: agenda_juju; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.agenda_juju (member_id, meeting_id, agenda_id, juju_num, stocks, voting, split_vote_yn, voted_yn) FROM stdin;
1	1	2	A005	50000	50000	f	f
1	1	3	A005	50000	50000	f	f
2	1	1	A001	150000	150000	f	f
2	1	2	A001	150000	150000	f	f
2	1	3	A001	150000	150000	f	f
281	1	1	A003	80000	80000	f	f
281	1	2	A003	80000	80000	f	f
281	1	3	A003	80000	80000	f	f
4	1	1	A007	95000	95000	f	f
4	1	2	A007	95000	95000	f	f
4	1	3	A007	95000	95000	f	f
1	2	4	A005	50000	50000	f	f
1	2	5	A005	50000	50000	f	f
1	2	6	A005	50000	50000	f	f
2	2	4	A001	150000	150000	f	f
2	2	5	A001	150000	150000	f	f
2	2	6	A001	150000	150000	f	f
281	2	4	A003	80000	80000	f	f
281	2	5	A003	80000	80000	f	f
281	2	6	A003	80000	80000	f	f
4	2	4	A007	95000	95000	f	f
4	2	5	A007	95000	95000	f	f
4	2	6	A007	95000	95000	f	f
1	3	7	A005	50000	50000	f	f
1	3	8	A005	50000	50000	f	f
1	3	9	A005	50000	50000	f	f
2	3	7	A001	150000	150000	f	f
2	3	8	A001	150000	150000	f	f
2	3	9	A001	150000	150000	f	f
281	3	7	A003	80000	80000	f	f
281	3	8	A003	80000	80000	f	f
281	3	9	A003	80000	80000	f	f
4	3	7	A007	95000	95000	f	f
4	3	8	A007	95000	95000	f	f
4	3	9	A007	95000	95000	f	f
1	4	10	A005	50000	50000	f	f
1	4	11	A005	50000	50000	f	f
1	4	12	A005	50000	50000	f	f
2	4	10	A001	150000	150000	f	f
2	4	11	A001	150000	150000	f	f
2	4	12	A001	150000	150000	f	f
281	4	10	A003	80000	80000	f	f
281	4	11	A003	80000	80000	f	f
281	4	12	A003	80000	80000	f	f
4	4	10	A007	95000	95000	f	f
4	4	11	A007	95000	95000	f	f
4	4	12	A007	95000	95000	f	f
1	5	13	A005	50000	50000	f	f
1	5	14	A005	50000	50000	f	f
1	5	15	A005	50000	50000	f	f
2	5	13	A001	150000	150000	f	f
2	5	14	A001	150000	150000	f	f
2	5	15	A001	150000	150000	f	f
281	5	13	A003	80000	80000	f	f
281	5	14	A003	80000	80000	f	f
281	5	15	A003	80000	80000	f	f
4	5	13	A007	95000	95000	f	f
4	5	14	A007	95000	95000	f	f
4	5	15	A007	95000	95000	f	f
1	6	16	A005	50000	50000	f	f
1	6	17	A005	50000	50000	f	f
1	6	18	A005	50000	50000	f	f
2	6	16	A001	150000	150000	f	f
2	6	17	A001	150000	150000	f	f
2	6	18	A001	150000	150000	f	f
281	6	16	A003	80000	80000	f	f
281	6	17	A003	80000	80000	f	f
281	6	18	A003	80000	80000	f	f
4	6	16	A007	95000	95000	f	f
4	6	17	A007	95000	95000	f	f
4	6	18	A007	95000	95000	f	f
1	7	19	A005	50000	50000	f	f
1	7	20	A005	50000	50000	f	f
1	7	21	A005	50000	50000	f	f
2	7	19	A001	150000	150000	f	f
2	7	20	A001	150000	150000	f	f
2	7	21	A001	150000	150000	f	f
281	7	19	A003	80000	80000	f	f
281	7	20	A003	80000	80000	f	f
281	7	21	A003	80000	80000	f	f
4	7	19	A007	95000	95000	f	f
4	7	20	A007	95000	95000	f	f
4	7	21	A007	95000	95000	f	f
1	8	22	A005	50000	50000	f	f
1	8	23	A005	50000	50000	f	f
1	8	24	A005	50000	50000	f	f
2	8	22	A001	150000	150000	f	f
2	8	23	A001	150000	150000	f	f
2	8	24	A001	150000	150000	f	f
281	8	22	A003	80000	80000	f	f
281	8	23	A003	80000	80000	f	f
281	8	24	A003	80000	80000	f	f
4	8	22	A007	95000	95000	f	f
4	8	23	A007	95000	95000	f	f
4	8	24	A007	95000	95000	f	f
1	9	25	A005	50000	50000	f	f
1	9	26	A005	50000	50000	f	f
1	9	27	A005	50000	50000	f	f
2	9	25	A001	150000	150000	f	f
2	9	26	A001	150000	150000	f	f
2	9	27	A001	150000	150000	f	f
281	9	25	A003	80000	80000	f	f
281	9	26	A003	80000	80000	f	f
281	9	27	A003	80000	80000	f	f
4	9	25	A007	95000	95000	f	f
4	9	26	A007	95000	95000	f	f
4	9	27	A007	95000	95000	f	f
1	10	28	A005	50000	50000	f	f
1	10	29	A005	50000	50000	f	f
1	10	30	A005	50000	50000	f	f
2	10	28	A001	150000	150000	f	f
2	10	29	A001	150000	150000	f	f
2	10	30	A001	150000	150000	f	f
281	10	28	A003	80000	80000	f	f
281	10	29	A003	80000	80000	f	f
281	10	30	A003	80000	80000	f	f
4	10	28	A007	95000	95000	f	f
4	10	29	A007	95000	95000	f	f
4	10	30	A007	95000	95000	f	f
1	11	31	A005	50000	50000	f	f
1	11	32	A005	50000	50000	f	f
1	11	33	A005	50000	50000	f	f
2	11	31	A001	150000	150000	f	f
2	11	32	A001	150000	150000	f	f
2	11	33	A001	150000	150000	f	f
281	11	31	A003	80000	80000	f	f
281	11	32	A003	80000	80000	f	f
281	11	33	A003	80000	80000	f	f
4	11	31	A007	95000	95000	f	f
4	11	32	A007	95000	95000	f	f
4	11	33	A007	95000	95000	f	f
1	13	37	A005	50000	50000	f	f
1	13	38	A005	50000	50000	f	f
1	13	39	A005	50000	50000	f	f
2	13	37	A001	150000	150000	f	f
2	13	38	A001	150000	150000	f	f
2	13	39	A001	150000	150000	f	f
281	13	37	A003	80000	80000	f	f
281	13	38	A003	80000	80000	f	f
281	13	39	A003	80000	80000	f	f
4	13	37	A007	95000	95000	f	f
4	13	38	A007	95000	95000	f	f
4	13	39	A007	95000	95000	f	f
1	14	40	A005	50000	50000	f	f
1	14	41	A005	50000	50000	f	f
1	14	42	A005	50000	50000	f	f
2	14	40	A001	150000	150000	f	f
2	14	41	A001	150000	150000	f	f
2	14	42	A001	150000	150000	f	f
281	14	40	A003	80000	80000	f	f
281	14	41	A003	80000	80000	f	f
281	14	42	A003	80000	80000	f	f
4	14	40	A007	95000	95000	f	f
4	14	41	A007	95000	95000	f	f
4	14	42	A007	95000	95000	f	f
1	15	43	A005	50000	50000	f	f
1	15	44	A005	50000	50000	f	f
1	15	45	A005	50000	50000	f	f
2	15	43	A001	150000	150000	f	f
2	15	44	A001	150000	150000	f	f
2	15	45	A001	150000	150000	f	f
281	15	43	A003	80000	80000	f	f
281	15	44	A003	80000	80000	f	f
281	15	45	A003	80000	80000	f	f
4	15	43	A007	95000	95000	f	f
4	15	44	A007	95000	95000	f	f
4	15	45	A007	95000	95000	f	f
1	16	46	A005	50000	50000	f	f
1	16	47	A005	50000	50000	f	f
1	16	48	A005	50000	50000	f	f
2	16	46	A001	150000	150000	f	f
2	16	47	A001	150000	150000	f	f
2	16	48	A001	150000	150000	f	f
281	16	46	A003	80000	80000	f	f
281	16	47	A003	80000	80000	f	f
281	16	48	A003	80000	80000	f	f
4	16	46	A007	95000	95000	f	f
4	16	47	A007	95000	95000	f	f
4	16	48	A007	95000	95000	f	f
1	17	49	A005	50000	50000	f	f
1	17	50	A005	50000	50000	f	f
1	17	51	A005	50000	50000	f	f
2	17	49	A001	150000	150000	f	f
2	17	50	A001	150000	150000	f	f
2	17	51	A001	150000	150000	f	f
281	17	49	A003	80000	80000	f	f
281	17	50	A003	80000	80000	f	f
281	17	51	A003	80000	80000	f	f
4	17	49	A007	95000	95000	f	f
4	17	50	A007	95000	95000	f	f
4	17	51	A007	95000	95000	f	f
1	18	52	A005	50000	50000	f	f
1	18	53	A005	50000	50000	f	f
1	18	54	A005	50000	50000	f	f
2	18	52	A001	150000	150000	f	f
2	18	53	A001	150000	150000	f	f
2	18	54	A001	150000	150000	f	f
281	18	52	A003	80000	80000	f	f
281	18	53	A003	80000	80000	f	f
281	18	54	A003	80000	80000	f	f
4	18	52	A007	95000	95000	f	f
4	18	53	A007	95000	95000	f	f
4	18	54	A007	95000	95000	f	f
1	19	55	A005	50000	50000	f	f
1	19	56	A005	50000	50000	f	f
1	19	57	A005	50000	50000	f	f
2	19	55	A001	150000	150000	f	f
2	19	56	A001	150000	150000	f	f
2	19	57	A001	150000	150000	f	f
281	19	55	A003	80000	80000	f	f
281	19	56	A003	80000	80000	f	f
281	19	57	A003	80000	80000	f	f
4	19	55	A007	95000	95000	f	f
4	19	56	A007	95000	95000	f	f
4	19	57	A007	95000	95000	f	f
1	20	58	A005	50000	50000	f	f
1	20	59	A005	50000	50000	f	f
1	20	60	A005	50000	50000	f	f
2	20	58	A001	150000	150000	f	f
2	20	59	A001	150000	150000	f	f
2	20	60	A001	150000	150000	f	f
281	20	58	A003	80000	80000	f	f
281	20	59	A003	80000	80000	f	f
281	20	60	A003	80000	80000	f	f
4	20	58	A007	95000	95000	f	f
4	20	59	A007	95000	95000	f	f
4	20	60	A007	95000	95000	f	f
1	21	61	A005	50000	50000	f	f
1	21	62	A005	50000	50000	f	f
1	21	63	A005	50000	50000	f	f
2	21	61	A001	150000	150000	f	f
2	21	62	A001	150000	150000	f	f
2	21	63	A001	150000	150000	f	f
281	21	61	A003	80000	80000	f	f
281	21	62	A003	80000	80000	f	f
281	21	63	A003	80000	80000	f	f
4	21	61	A007	95000	95000	f	f
4	21	62	A007	95000	95000	f	f
4	21	63	A007	95000	95000	f	f
1	22	64	A005	50000	50000	f	f
1	22	65	A005	50000	50000	f	f
1	22	66	A005	50000	50000	f	f
2	22	64	A001	150000	150000	f	f
2	22	65	A001	150000	150000	f	f
2	22	66	A001	150000	150000	f	f
281	22	64	A003	80000	80000	f	f
281	22	65	A003	80000	80000	f	f
281	22	66	A003	80000	80000	f	f
4	22	64	A007	95000	95000	f	f
4	22	65	A007	95000	95000	f	f
4	22	66	A007	95000	95000	f	f
1	23	67	A005	50000	50000	f	f
1	23	68	A005	50000	50000	f	f
1	23	69	A005	50000	50000	f	f
2	23	67	A001	150000	150000	f	f
2	23	68	A001	150000	150000	f	f
2	23	69	A001	150000	150000	f	f
281	23	67	A003	80000	80000	f	f
281	23	68	A003	80000	80000	f	f
281	23	69	A003	80000	80000	f	f
4	23	67	A007	95000	95000	f	f
4	23	68	A007	95000	95000	f	f
4	23	69	A007	95000	95000	f	f
1	24	70	A005	50000	50000	f	f
1	24	71	A005	50000	50000	f	f
1	24	72	A005	50000	50000	f	f
2	24	70	A001	150000	150000	f	f
2	24	71	A001	150000	150000	f	f
2	24	72	A001	150000	150000	f	f
281	24	70	A003	80000	80000	f	f
281	24	71	A003	80000	80000	f	f
281	24	72	A003	80000	80000	f	f
4	24	70	A007	95000	95000	f	f
4	24	71	A007	95000	95000	f	f
4	24	72	A007	95000	95000	f	f
1	25	73	A005	50000	50000	f	f
1	25	74	A005	50000	50000	f	f
1	25	75	A005	50000	50000	f	f
2	25	73	A001	150000	150000	f	f
2	25	74	A001	150000	150000	f	f
2	25	75	A001	150000	150000	f	f
281	25	73	A003	80000	80000	f	f
281	25	74	A003	80000	80000	f	f
281	25	75	A003	80000	80000	f	f
4	25	73	A007	95000	95000	f	f
4	25	74	A007	95000	95000	f	f
4	25	75	A007	95000	95000	f	f
1	26	76	A005	50000	50000	f	f
1	26	77	A005	50000	50000	f	f
1	26	78	A005	50000	50000	f	f
2	26	76	A001	150000	150000	f	f
2	26	77	A001	150000	150000	f	f
2	26	78	A001	150000	150000	f	f
281	26	76	A003	80000	80000	f	f
281	26	77	A003	80000	80000	f	f
281	26	78	A003	80000	80000	f	f
4	26	76	A007	95000	95000	f	f
4	26	77	A007	95000	95000	f	f
4	26	78	A007	95000	95000	f	f
1	27	79	A005	50000	50000	f	f
1	27	80	A005	50000	50000	f	f
1	27	81	A005	50000	50000	f	f
2	27	79	A001	150000	150000	f	f
2	27	80	A001	150000	150000	f	f
2	27	81	A001	150000	150000	f	f
281	27	79	A003	80000	80000	f	f
281	27	80	A003	80000	80000	f	f
281	27	81	A003	80000	80000	f	f
4	27	79	A007	95000	95000	f	f
4	27	80	A007	95000	95000	f	f
4	27	81	A007	95000	95000	f	f
1	28	82	A005	50000	50000	f	f
1	28	83	A005	50000	50000	f	f
1	28	84	A005	50000	50000	f	f
2	28	82	A001	150000	150000	f	f
2	28	83	A001	150000	150000	f	f
2	28	84	A001	150000	150000	f	f
281	28	82	A003	80000	80000	f	f
281	28	83	A003	80000	80000	f	f
281	28	84	A003	80000	80000	f	f
4	28	82	A007	95000	95000	f	f
4	28	83	A007	95000	95000	f	f
4	28	84	A007	95000	95000	f	f
1	29	85	A005	50000	50000	f	f
1	29	86	A005	50000	50000	f	f
1	29	87	A005	50000	50000	f	f
2	29	85	A001	150000	150000	f	f
2	29	86	A001	150000	150000	f	f
2	29	87	A001	150000	150000	f	f
281	29	85	A003	80000	80000	f	f
281	29	86	A003	80000	80000	f	f
281	29	87	A003	80000	80000	f	f
4	29	85	A007	95000	95000	f	f
4	29	86	A007	95000	95000	f	f
4	29	87	A007	95000	95000	f	f
1	30	88	A005	50000	50000	f	f
1	30	89	A005	50000	50000	f	f
1	30	90	A005	50000	50000	f	f
2	30	88	A001	150000	150000	f	f
2	30	89	A001	150000	150000	f	f
2	30	90	A001	150000	150000	f	f
281	30	88	A003	80000	80000	f	f
281	30	89	A003	80000	80000	f	f
281	30	90	A003	80000	80000	f	f
4	30	88	A007	95000	95000	f	f
4	30	89	A007	95000	95000	f	f
4	30	90	A007	95000	95000	f	f
1	31	91	A005	50000	50000	f	f
1	31	92	A005	50000	50000	f	f
1	31	93	A005	50000	50000	f	f
2	31	91	A001	150000	150000	f	f
2	31	92	A001	150000	150000	f	f
2	31	93	A001	150000	150000	f	f
281	31	91	A003	80000	80000	f	f
281	31	92	A003	80000	80000	f	f
281	31	93	A003	80000	80000	f	f
4	31	91	A007	95000	95000	f	f
4	31	92	A007	95000	95000	f	f
4	31	93	A007	95000	95000	f	f
1	32	94	A005	50000	50000	f	f
1	32	95	A005	50000	50000	f	f
1	32	96	A005	50000	50000	f	f
2	32	94	A001	150000	150000	f	f
2	32	95	A001	150000	150000	f	f
2	32	96	A001	150000	150000	f	f
281	32	94	A003	80000	80000	f	f
281	32	95	A003	80000	80000	f	f
281	32	96	A003	80000	80000	f	f
4	32	94	A007	95000	95000	f	f
4	32	95	A007	95000	95000	f	f
4	32	96	A007	95000	95000	f	f
1	33	97	A005	50000	50000	f	f
1	33	98	A005	50000	50000	f	f
1	33	99	A005	50000	50000	f	f
2	33	97	A001	150000	150000	f	f
2	33	98	A001	150000	150000	f	f
2	33	99	A001	150000	150000	f	f
281	33	97	A003	80000	80000	f	f
281	33	98	A003	80000	80000	f	f
281	33	99	A003	80000	80000	f	f
4	33	97	A007	95000	95000	f	f
4	33	98	A007	95000	95000	f	f
4	33	99	A007	95000	95000	f	f
1	34	100	A005	50000	50000	f	f
1	34	101	A005	50000	50000	f	f
1	34	102	A005	50000	50000	f	f
2	34	100	A001	150000	150000	f	f
2	34	101	A001	150000	150000	f	f
2	34	102	A001	150000	150000	f	f
281	34	100	A003	80000	80000	f	f
281	34	101	A003	80000	80000	f	f
281	34	102	A003	80000	80000	f	f
4	34	100	A007	95000	95000	f	f
4	34	101	A007	95000	95000	f	f
4	34	102	A007	95000	95000	f	f
1	35	103	A005	50000	50000	f	f
1	35	104	A005	50000	50000	f	f
1	35	105	A005	50000	50000	f	f
2	35	103	A001	150000	150000	f	f
2	35	104	A001	150000	150000	f	f
2	35	105	A001	150000	150000	f	f
281	35	103	A003	80000	80000	f	f
281	35	104	A003	80000	80000	f	f
281	35	105	A003	80000	80000	f	f
4	35	103	A007	95000	95000	f	f
4	35	104	A007	95000	95000	f	f
4	35	105	A007	95000	95000	f	f
1	36	106	A005	50000	50000	f	f
1	36	107	A005	50000	50000	f	f
1	36	108	A005	50000	50000	f	f
2	36	106	A001	150000	150000	f	f
2	36	107	A001	150000	150000	f	f
2	36	108	A001	150000	150000	f	f
281	36	106	A003	80000	80000	f	f
281	36	107	A003	80000	80000	f	f
281	36	108	A003	80000	80000	f	f
4	36	106	A007	95000	95000	f	f
4	36	107	A007	95000	95000	f	f
4	36	108	A007	95000	95000	f	f
1	37	109	A005	50000	50000	f	f
1	37	110	A005	50000	50000	f	f
1	37	111	A005	50000	50000	f	f
2	37	109	A001	150000	150000	f	f
2	37	110	A001	150000	150000	f	f
2	37	111	A001	150000	150000	f	f
281	37	109	A003	80000	80000	f	f
281	37	110	A003	80000	80000	f	f
281	37	111	A003	80000	80000	f	f
4	37	109	A007	95000	95000	f	f
4	37	110	A007	95000	95000	f	f
4	37	111	A007	95000	95000	f	f
1	38	112	A005	50000	50000	f	f
1	38	113	A005	50000	50000	f	f
1	38	114	A005	50000	50000	f	f
2	38	112	A001	150000	150000	f	f
2	38	113	A001	150000	150000	f	f
2	38	114	A001	150000	150000	f	f
281	38	112	A003	80000	80000	f	f
281	38	113	A003	80000	80000	f	f
281	38	114	A003	80000	80000	f	f
4	38	112	A007	95000	95000	f	f
4	38	113	A007	95000	95000	f	f
4	38	114	A007	95000	95000	f	f
1	39	115	A005	50000	50000	f	f
1	39	116	A005	50000	50000	f	f
1	39	117	A005	50000	50000	f	f
2	39	115	A001	150000	150000	f	f
2	39	116	A001	150000	150000	f	f
2	39	117	A001	150000	150000	f	f
281	39	115	A003	80000	80000	f	f
281	39	116	A003	80000	80000	f	f
281	39	117	A003	80000	80000	f	f
4	39	115	A007	95000	95000	f	f
4	39	116	A007	95000	95000	f	f
4	39	117	A007	95000	95000	f	f
1	40	118	A005	50000	50000	f	f
1	40	119	A005	50000	50000	f	f
1	40	120	A005	50000	50000	f	f
2	40	118	A001	150000	150000	f	f
2	40	119	A001	150000	150000	f	f
2	40	120	A001	150000	150000	f	f
281	40	118	A003	80000	80000	f	f
281	40	119	A003	80000	80000	f	f
281	40	120	A003	80000	80000	f	f
4	40	118	A007	95000	95000	f	f
4	40	119	A007	95000	95000	f	f
4	40	120	A007	95000	95000	f	f
1	41	121	A005	50000	50000	f	f
1	41	122	A005	50000	50000	f	f
1	41	123	A005	50000	50000	f	f
2	41	121	A001	150000	150000	f	f
2	41	122	A001	150000	150000	f	f
2	41	123	A001	150000	150000	f	f
281	41	121	A003	80000	80000	f	f
281	41	122	A003	80000	80000	f	f
281	41	123	A003	80000	80000	f	f
4	41	121	A007	95000	95000	f	f
4	41	122	A007	95000	95000	f	f
4	41	123	A007	95000	95000	f	f
1	42	124	A005	50000	50000	f	f
1	42	125	A005	50000	50000	f	f
1	42	126	A005	50000	50000	f	f
2	42	124	A001	150000	150000	f	f
2	42	125	A001	150000	150000	f	f
2	42	126	A001	150000	150000	f	f
281	42	124	A003	80000	80000	f	f
281	42	125	A003	80000	80000	f	f
281	42	126	A003	80000	80000	f	f
4	42	124	A007	95000	95000	f	f
4	42	125	A007	95000	95000	f	f
4	42	126	A007	95000	95000	f	f
1	43	127	A005	50000	50000	f	f
1	43	128	A005	50000	50000	f	f
1	43	129	A005	50000	50000	f	f
2	43	127	A001	150000	150000	f	f
2	43	128	A001	150000	150000	f	f
2	43	129	A001	150000	150000	f	f
281	43	127	A003	80000	80000	f	f
281	43	128	A003	80000	80000	f	f
281	43	129	A003	80000	80000	f	f
4	43	127	A007	95000	95000	f	f
4	43	128	A007	95000	95000	f	f
4	43	129	A007	95000	95000	f	f
1	44	130	A005	50000	50000	f	f
1	44	131	A005	50000	50000	f	f
1	44	132	A005	50000	50000	f	f
2	44	130	A001	150000	150000	f	f
2	44	131	A001	150000	150000	f	f
2	44	132	A001	150000	150000	f	f
281	44	130	A003	80000	80000	f	f
281	44	131	A003	80000	80000	f	f
281	44	132	A003	80000	80000	f	f
4	44	130	A007	95000	95000	f	f
4	44	131	A007	95000	95000	f	f
4	44	132	A007	95000	95000	f	f
1	45	133	A005	50000	50000	f	f
1	45	134	A005	50000	50000	f	f
1	45	135	A005	50000	50000	f	f
2	45	133	A001	150000	150000	f	f
2	45	134	A001	150000	150000	f	f
2	45	135	A001	150000	150000	f	f
281	45	133	A003	80000	80000	f	f
281	45	134	A003	80000	80000	f	f
281	45	135	A003	80000	80000	f	f
4	45	133	A007	95000	95000	f	f
4	45	134	A007	95000	95000	f	f
4	45	135	A007	95000	95000	f	f
1	46	136	A005	50000	50000	f	f
1	46	137	A005	50000	50000	f	f
1	46	138	A005	50000	50000	f	f
2	46	136	A001	150000	150000	f	f
2	46	137	A001	150000	150000	f	f
2	46	138	A001	150000	150000	f	f
281	46	136	A003	80000	80000	f	f
281	46	137	A003	80000	80000	f	f
281	46	138	A003	80000	80000	f	f
4	46	136	A007	95000	95000	f	f
4	46	137	A007	95000	95000	f	f
4	46	138	A007	95000	95000	f	f
1	47	139	A005	50000	50000	f	f
1	47	140	A005	50000	50000	f	f
1	47	141	A005	50000	50000	f	f
2	47	139	A001	150000	150000	f	f
2	47	140	A001	150000	150000	f	f
2	47	141	A001	150000	150000	f	f
281	47	139	A003	80000	80000	f	f
281	47	140	A003	80000	80000	f	f
281	47	141	A003	80000	80000	f	f
4	47	139	A007	95000	95000	f	f
4	47	140	A007	95000	95000	f	f
4	47	141	A007	95000	95000	f	f
1	48	142	A005	50000	50000	f	f
1	48	143	A005	50000	50000	f	f
1	48	144	A005	50000	50000	f	f
2	48	142	A001	150000	150000	f	f
2	48	143	A001	150000	150000	f	f
2	48	144	A001	150000	150000	f	f
281	48	142	A003	80000	80000	f	f
281	48	143	A003	80000	80000	f	f
281	48	144	A003	80000	80000	f	f
4	48	142	A007	95000	95000	f	f
4	48	143	A007	95000	95000	f	f
4	48	144	A007	95000	95000	f	f
1	49	145	A005	50000	50000	f	f
1	49	146	A005	50000	50000	f	f
1	49	147	A005	50000	50000	f	f
2	49	145	A001	150000	150000	f	f
2	49	146	A001	150000	150000	f	f
2	49	147	A001	150000	150000	f	f
281	49	145	A003	80000	80000	f	f
281	49	146	A003	80000	80000	f	f
281	49	147	A003	80000	80000	f	f
4	49	145	A007	95000	95000	f	f
4	49	146	A007	95000	95000	f	f
4	49	147	A007	95000	95000	f	f
1	50	148	A005	50000	50000	f	f
1	50	149	A005	50000	50000	f	f
1	50	150	A005	50000	50000	f	f
2	50	148	A001	150000	150000	f	f
2	50	149	A001	150000	150000	f	f
2	50	150	A001	150000	150000	f	f
281	50	148	A003	80000	80000	f	f
281	50	149	A003	80000	80000	f	f
281	50	150	A003	80000	80000	f	f
4	50	148	A007	95000	95000	f	f
4	50	149	A007	95000	95000	f	f
4	50	150	A007	95000	95000	f	f
1	1	1	A005	50000	50000	f	t
515	11	31	A999	200000	200000	f	f
515	11	32	A999	200000	200000	f	f
515	11	33	A999	200000	200000	f	f
282	11	31	A999	200000	200000	f	f
282	11	32	A999	200000	200000	f	f
282	11	33	A999	200000	200000	f	f
516	12	34	A001	150000	150000	f	f
516	12	35	A001	150000	150000	f	f
516	12	36	A001	150000	150000	f	f
515	12	34	A001	150000	150000	f	f
515	12	35	A001	150000	150000	f	f
515	12	36	A001	150000	150000	f	f
477	12	34	A001	150000	0	f	f
477	12	35	A001	150000	150000	f	f
477	12	36	A001	150000	150000	t	f
477	21	61	A012	130000	130000	f	f
474	12	34	A008	180000	180000	f	f
474	12	35	A008	180000	180000	f	f
474	12	36	A008	180000	180000	f	f
477	21	62	A012	130000	130000	f	f
477	21	63	A012	130000	130000	f	f
\.


--
-- TOC entry 3623 (class 0 OID 17356)
-- Dependencies: 234
-- Data for Name: juju_list; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.juju_list (id, juju_num, juju_list_file_id, meeting_id, juju_name, stocks, stock_type) FROM stdin;
2	A002	1	1	주빈	220000	보통주
3	A003	1	1	임주빈	80000	보통주
4	A004	1	1	Juby	350000	보통주
5	A005	1	1	김준혁	50000	우선주
6	A006	1	1	Intae In	120000	보통주
7	A007	1	1	조영빈	95000	보통주
9	A009	1	1	선진	45000	우선주
10	A010	1	1	박준호	300000	보통주
14	A999	1	11	조영빈	200000	보통주
20	SH001	8	102	김준혁	1000	보통주
21	SH002	8	102	김찬기	2500	차상주
22	SH003	8	102	임주빈	1200	보통주
23	SH004	8	102	박준호	1800	우선주
24	SH001	8	102	서일훈	500	보통주
8	A008	1	12	박준호	180000	보통주
1	A001	1	12	찬기	150000	보통주
12	A012	1	21	서일훈	130000	보통주
11	A011	1	21	서일훈	110000	보통주
13	A013	1	21	김선진	75000	보통주
63	곽승준	41	279	곽승준	7324	보통주
64	권예경	41	279	권예경	2527	보통주
65	김강산	41	279	김강산	6275	보통주
66	김대현	41	279	김대현	7688	보통주
67	김동욱	41	279	김동욱	5601	보통주
68	김성민	41	279	김성민	1153	보통주
69	김영우	41	279	김영우	1165	보통주
70	김지윤	41	279	김지윤	5016	보통주
71	김지은	41	279	김지은	7255	보통주
72	김찬기	41	279	김찬기	1695	보통주
73	김해리	41	279	김해리	590	보통주
74	김형석	41	279	김형석	9016	보통주
75	박세호	41	279	박세호	8985	보통주
76	박수정	41	279	박수정	5401	보통주
77	박주연	41	279	박주연	2746	보통주
78	박준호	41	279	박준호	1169	보통주
79	배윤상	41	279	배윤상	1824	보통주
80	배제언	41	279	배제언	5621	보통주
81	서일훈	41	279	서일훈	1026	보통주
82	손영재	41	279	손영재	4992	보통주
83	신승용	41	279	신승용	6530	보통주
84	신재은	41	279	신재은	6703	보통주
85	양동환	41	279	양동환	172	보통주
86	연제현	41	279	연제현	1641	보통주
87	유건우	41	279	유건우	7114	보통주
88	유승현	41	279	유승현	4841	보통주
89	유예은	41	279	유예은	4222	보통주
90	유형탁	41	279	유형탁	1925	보통주
91	이석철	41	279	이석철	6831	보통주
92	이윤동	41	279	이윤동	6831	보통주
93	이창열	41	279	이창열	8919	보통주
94	이체라	41	279	이체라	9464	보통주
95	이효은	41	279	이효은	8345	보통주
96	이효진	41	279	이효진	6064	보통주
97	임주빈	41	279	임주빈	8224	보통주
98	임한결	41	279	임한결	5340	보통주
99	장철환	41	279	장철환	714	보통주
100	전지환	41	279	전지환	8997	보통주
101	조민기	41	279	조민기	3475	보통주
102	조정래	41	279	조정래	7147	보통주
103	진효창	41	279	진효창	4031	보통주
104	차성현	41	279	차성현	1717	보통주
105	최인혁	41	279	최인혁	2419	보통주
106	하다예	41	279	하다예	9586	보통주
107	한선주	41	279	한선주	6281	보통주
108	황동혁	41	279	황동혁	7924	보통주
109	황희준	41	279	황희준	7225	보통주
110	김도훈	41	279	김도훈	5395	보통주
111	노규백	41	279	노규백	640	보통주
112	문소윤	41	279	문소윤	4965	보통주
113	송영재	41	279	송영재	4979	보통주
114	안희은	41	279	안희은	2313	보통주
115	양지웅	41	279	양지웅	3371	보통주
116	임태원	41	279	임태원	380	보통주
117	조민재	41	279	조민재	2138	보통주
118	최혁진	41	279	최혁진	6207	보통주
119	이상현	41	279	이상현	3205	보통주
120	김선진	41	279	김선진	5570	보통주
121	김민경	41	279	김민경	9857	보통주
128	SH001	43	281	김준혁	1000	보통주
129	SH002	43	281	김찬기	2500	차상주
130	SH003	43	281	임주빈	1200	보통주
131	SH004	43	281	박준호	1800	우선주
132	SH006	43	281	서일훈	500	보통주
133	SH005	43	281	조영빈	1000	우선주
134	SH001	44	282	김준혁	1000	보통주
135	SH002	44	282	김찬기	2500	차상주
136	SH003	44	282	임주빈	1200	보통주
137	SH004	44	282	박준호	1800	우선주
138	SH006	44	282	서일훈	500	보통주
139	SH005	44	282	조영빈	1000	우선주
\.


--
-- TOC entry 3618 (class 0 OID 17260)
-- Dependencies: 229
-- Data for Name: juju_list_file; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.juju_list_file (id, meeting_id, submitter_id, file_name, file_path) FROM stdin;
1	1	1	samsung_shareholders_2025.xlsx	/uploads/1/samsung_shareholders_2025.xlsx
8	102	1	test10.csv	uploads/e88c4942-b427-467c-a1ef-d831e2ca17b1_test10.csv
41	279	41	주주명부_SSAFY.csv	uploads/fc449c72-9b3b-4e32-96b0-ebb032ead6c3_주주명부_SSAFY.csv
43	281	1	test60.csv	uploads/0f0b33c1-cd4c-4efc-96de-37d8c7c55208_test60.csv
44	282	1	test60.csv	uploads/0bc20ded-ad7d-474d-843d-151cfbf5fa30_test60.csv
\.


--
-- TOC entry 3607 (class 0 OID 16788)
-- Dependencies: 218
-- Data for Name: meeting_juju; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.meeting_juju (member_id, meeting_id, juju_num, stocks, voting, voice, name) FROM stdin;
1	1	A005	50000	50000	t	김준혁
2	1	A001	150000	150000	t	찬기
281	1	A003	80000	80000	t	\N
4	1	A007	95000	95000	t	\N
1	2	A005	50000	50000	t	김준혁
2	2	A001	150000	150000	t	찬기
281	2	A003	80000	80000	t	\N
4	2	A007	95000	95000	t	\N
1	3	A005	50000	50000	t	김준혁
2	3	A001	150000	150000	t	찬기
281	3	A003	80000	80000	t	\N
4	3	A007	95000	95000	t	\N
1	4	A005	50000	50000	t	김준혁
2	4	A001	150000	150000	t	찬기
281	4	A003	80000	80000	t	\N
4	4	A007	95000	95000	t	\N
1	5	A005	50000	50000	t	김준혁
2	5	A001	150000	150000	t	찬기
281	5	A003	80000	80000	t	\N
4	5	A007	95000	95000	t	\N
1	6	A005	50000	50000	t	김준혁
2	6	A001	150000	150000	t	찬기
281	6	A003	80000	80000	t	\N
4	6	A007	95000	95000	t	\N
1	7	A005	50000	50000	t	김준혁
2	7	A001	150000	150000	t	찬기
281	7	A003	80000	80000	t	\N
4	7	A007	95000	95000	t	\N
1	8	A005	50000	50000	t	김준혁
2	8	A001	150000	150000	t	찬기
281	8	A003	80000	80000	t	\N
4	8	A007	95000	95000	t	\N
1	9	A005	50000	50000	t	김준혁
2	9	A001	150000	150000	t	찬기
281	9	A003	80000	80000	t	\N
4	9	A007	95000	95000	t	\N
1	10	A005	50000	50000	t	김준혁
2	10	A001	150000	150000	t	찬기
281	10	A003	80000	80000	t	\N
4	10	A007	95000	95000	t	\N
1	11	A005	50000	50000	t	김준혁
2	11	A001	150000	150000	t	찬기
281	11	A003	80000	80000	t	\N
4	11	A007	95000	95000	t	\N
1	12	A005	50000	50000	t	김준혁
281	12	A003	80000	80000	t	\N
4	12	A007	95000	95000	t	\N
1	13	A005	50000	50000	t	김준혁
2	13	A001	150000	150000	t	찬기
281	13	A003	80000	80000	t	\N
4	13	A007	95000	95000	t	\N
1	14	A005	50000	50000	t	김준혁
2	14	A001	150000	150000	t	찬기
281	14	A003	80000	80000	t	\N
4	14	A007	95000	95000	t	\N
1	15	A005	50000	50000	t	김준혁
2	15	A001	150000	150000	t	찬기
281	15	A003	80000	80000	t	\N
4	15	A007	95000	95000	t	\N
1	16	A005	50000	50000	t	김준혁
2	16	A001	150000	150000	t	찬기
281	16	A003	80000	80000	t	\N
4	16	A007	95000	95000	t	\N
1	17	A005	50000	50000	t	김준혁
2	17	A001	150000	150000	t	찬기
281	17	A003	80000	80000	t	\N
4	17	A007	95000	95000	t	\N
1	18	A005	50000	50000	t	김준혁
2	18	A001	150000	150000	t	찬기
281	18	A003	80000	80000	t	\N
4	18	A007	95000	95000	t	\N
1	19	A005	50000	50000	t	김준혁
2	19	A001	150000	150000	t	찬기
281	19	A003	80000	80000	t	\N
4	19	A007	95000	95000	t	\N
1	20	A005	50000	50000	t	김준혁
2	20	A001	150000	150000	t	찬기
281	20	A003	80000	80000	t	\N
4	20	A007	95000	95000	t	\N
1	21	A005	50000	50000	t	김준혁
2	21	A001	150000	150000	t	찬기
281	21	A003	80000	80000	t	\N
4	21	A007	95000	95000	t	\N
1	22	A005	50000	50000	t	김준혁
2	22	A001	150000	150000	t	찬기
281	22	A003	80000	80000	t	\N
4	22	A007	95000	95000	t	\N
1	23	A005	50000	50000	t	김준혁
2	23	A001	150000	150000	t	찬기
281	23	A003	80000	80000	t	\N
4	23	A007	95000	95000	t	\N
1	24	A005	50000	50000	t	김준혁
2	24	A001	150000	150000	t	찬기
281	24	A003	80000	80000	t	\N
4	24	A007	95000	95000	t	\N
1	25	A005	50000	50000	t	김준혁
2	25	A001	150000	150000	t	찬기
281	25	A003	80000	80000	t	\N
4	25	A007	95000	95000	t	\N
1	26	A005	50000	50000	t	김준혁
2	26	A001	150000	150000	t	찬기
281	26	A003	80000	80000	t	\N
4	26	A007	95000	95000	t	\N
1	27	A005	50000	50000	t	김준혁
2	27	A001	150000	150000	t	찬기
281	27	A003	80000	80000	t	\N
4	27	A007	95000	95000	t	\N
1	28	A005	50000	50000	t	김준혁
2	28	A001	150000	150000	t	찬기
281	28	A003	80000	80000	t	\N
4	28	A007	95000	95000	t	\N
1	29	A005	50000	50000	t	김준혁
2	29	A001	150000	150000	t	찬기
281	29	A003	80000	80000	t	\N
4	29	A007	95000	95000	t	\N
1	30	A005	50000	50000	t	김준혁
2	30	A001	150000	150000	t	찬기
281	30	A003	80000	80000	t	\N
4	30	A007	95000	95000	t	\N
1	31	A005	50000	50000	t	김준혁
2	31	A001	150000	150000	t	찬기
281	31	A003	80000	80000	t	\N
4	31	A007	95000	95000	t	\N
1	32	A005	50000	50000	t	김준혁
2	32	A001	150000	150000	t	찬기
281	32	A003	80000	80000	t	\N
4	32	A007	95000	95000	t	\N
1	33	A005	50000	50000	t	김준혁
2	33	A001	150000	150000	t	찬기
281	33	A003	80000	80000	t	\N
4	33	A007	95000	95000	t	\N
1	34	A005	50000	50000	t	김준혁
2	34	A001	150000	150000	t	찬기
281	34	A003	80000	80000	t	\N
4	34	A007	95000	95000	t	\N
1	35	A005	50000	50000	t	김준혁
2	35	A001	150000	150000	t	찬기
281	35	A003	80000	80000	t	\N
4	35	A007	95000	95000	t	\N
1	36	A005	50000	50000	t	김준혁
2	36	A001	150000	150000	t	찬기
281	36	A003	80000	80000	t	\N
4	36	A007	95000	95000	t	\N
1	37	A005	50000	50000	t	김준혁
2	37	A001	150000	150000	t	찬기
281	37	A003	80000	80000	t	\N
4	37	A007	95000	95000	t	\N
1	38	A005	50000	50000	t	김준혁
2	38	A001	150000	150000	t	찬기
281	38	A003	80000	80000	t	\N
4	38	A007	95000	95000	t	\N
1	39	A005	50000	50000	t	김준혁
2	39	A001	150000	150000	t	찬기
281	39	A003	80000	80000	t	\N
4	39	A007	95000	95000	t	\N
1	40	A005	50000	50000	t	김준혁
2	40	A001	150000	150000	t	찬기
281	40	A003	80000	80000	t	\N
4	40	A007	95000	95000	t	\N
1	41	A005	50000	50000	t	김준혁
2	41	A001	150000	150000	t	찬기
281	41	A003	80000	80000	t	\N
4	41	A007	95000	95000	t	\N
1	42	A005	50000	50000	t	김준혁
2	42	A001	150000	150000	t	찬기
281	42	A003	80000	80000	t	\N
4	42	A007	95000	95000	t	\N
1	43	A005	50000	50000	t	김준혁
2	43	A001	150000	150000	t	찬기
281	43	A003	80000	80000	t	\N
4	43	A007	95000	95000	t	\N
1	44	A005	50000	50000	t	김준혁
2	44	A001	150000	150000	t	찬기
281	44	A003	80000	80000	t	\N
4	44	A007	95000	95000	t	\N
1	45	A005	50000	50000	t	김준혁
2	45	A001	150000	150000	t	찬기
281	45	A003	80000	80000	t	\N
4	45	A007	95000	95000	t	\N
1	46	A005	50000	50000	t	김준혁
2	46	A001	150000	150000	t	찬기
281	46	A003	80000	80000	t	\N
4	46	A007	95000	95000	t	\N
1	47	A005	50000	50000	t	김준혁
2	47	A001	150000	150000	t	찬기
281	47	A003	80000	80000	t	\N
4	47	A007	95000	95000	t	\N
1	48	A005	50000	50000	t	김준혁
2	48	A001	150000	150000	t	찬기
281	48	A003	80000	80000	t	\N
4	48	A007	95000	95000	t	\N
1	49	A005	50000	50000	t	김준혁
2	49	A001	150000	150000	t	찬기
281	49	A003	80000	80000	t	\N
4	49	A007	95000	95000	t	\N
1	50	A005	50000	50000	t	김준혁
2	50	A001	150000	150000	t	찬기
281	50	A003	80000	80000	t	\N
4	50	A007	95000	95000	t	\N
515	11	A999	200000	200000	\N	조영빈
282	11	A999	200000	200000	\N	조영빈
516	12	A001	150000	150000	\N	찬기
515	12	A001	150000	150000	\N	찬기
474	12	A008	180000	180000	\N	박준호
477	12	A001	150000	150000	\N	찬기
477	21	A012	130000	130000	\N	서일훈
474	279	박준호	1169	1169	\N	박준호
\.


--
-- TOC entry 3604 (class 0 OID 16664)
-- Dependencies: 215
-- Data for Name: meetings; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.meetings (id, title, company_name, description, is_offline, location, is_public, status, total_stocks, video_url, host_id, datetime) FROM stdin;
2	SK하이닉스 제76기 정기주주총회	SK하이닉스	제76기 정기주주총회. 재무제표 승인 및 배당, 사외이사 선임의 건.	f	경기 이천시 부발읍 경충대로 2091	f	예정	728002365	https://ir.skhynix.com/agm/76	2	2025-03-16 09:00:00
3	LG에너지솔루션 제3기 정기주주총회	LG에너지솔루션	제3기 정기주주총회. 이사 보수한도 승인 및 정관 일부 변경의 건.	t	서울특별시 영등포구 여의대로 108	f	예정	234000000	https://ir.lgensol.com/agm/3	3	2025-03-17 09:00:00
4	현대자동차 제57기 정기주주총회	현대자동차	제57기 정기주주총회. 재무제표 승인, 이사 선임, 배당 결의의 건.	f	서울특별시 서초구 헌릉로 12	t	예정	2118681570	https://ir.hyundai.com/agm/57	4	2025-03-18 09:00:00
5	POSCO홀딩스 제56기 정기주주총회	POSCO홀딩스	제56기 정기주주총회. 사업보고 및 감사보고, 정관 변경의 건.	t	경북 포항시 남구 동해안로 6261	f	예정	76790915	https://ir.posco-inc.com/agm/56	1	2025-03-19 09:00:00
6	카카오 제29기 정기주주총회	카카오	제29기 정기주주총회. 재무제표 승인, 주식매수선택권 부여의 건.	f	제주특별자치도 제주시 첨단로 242	t	예정	443725621	https://ir.kakaocorp.com/agm/29	2	2025-03-20 09:00:00
7	NAVER 제25기 정기주주총회	NAVER	제25기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	경기 성남시 분당구 불정로 6	f	예정	164213560	https://ir.navercorp.com/agm/25	3	2025-03-21 09:00:00
8	기아 제80기 정기주주총회	기아	제80기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	서울특별시 서초구 헌릉로 12	t	예정	401297066	https://ir.kia.com/agm/80	4	2025-03-22 09:00:00
9	KB금융 제16기 정기주주총회	KB금융	제16기 정기주주총회. 이사 보수한도 승인 및 정관 변경의 건.	t	서울특별시 영등포구 국제금융로8길 26	f	예정	416551139	https://ir.kbfg.com/agm/16	1	2025-03-23 09:00:00
10	신한지주 제23기 정기주주총회	신한지주	제23기 정기주주총회. 재무제표 승인 및 사외이사 선임의 건.	f	서울특별시 중구 세종대로9길 20	t	예정	516393433	https://ir.shinhangroup.com/agm/23	2	2025-03-24 09:00:00
11	삼성SDI 제54기 정기주주총회	삼성SDI	제54기 정기주주총회. 재무제표 및 연결재무제표 승인의 건.	t	충남 천안시 서북구 번영로 467	f	진행중	68796593	https://ir.samsungsdi.co.kr/agm/54	3	2025-03-25 09:00:00
12	LG화학 제23기 정기주주총회	LG화학	제23기 정기주주총회. 이사 선임 및 감사위원회 위원 선임의 건.	f	서울특별시 영등포구 여의대로 128	t	진행중	70592343	https://ir.lgchem.com/agm/23	4	2025-03-26 09:00:00
13	셀트리온 제33기 정기주주총회	셀트리온	제33기 정기주주총회. 정관 일부 변경 및 이사 보수한도 승인의 건.	t	인천광역시 연수구 아카데미로 23	f	진행중	218206978	https://ir.celltrion.com/agm/33	1	2025-03-27 09:00:00
14	삼성물산 제59기 정기주주총회	삼성물산	제59기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	서울특별시 강동구 상일로6길 26	t	진행중	186989492	https://ir.samsungcnt.com/agm/59	2	2025-03-28 09:00:00
15	현대모비스 제47기 정기주주총회	현대모비스	제47기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	서울특별시 강남구 테헤란로 203	f	진행중	94458852	https://ir.mobis.co.kr/agm/47	3	2025-03-29 09:00:00
16	LG전자 제22기 정기주주총회	LG전자	제22기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	서울특별시 영등포구 여의대로 128	t	진행중	163653481	https://ir.lge.co.kr/agm/22	4	2025-03-30 09:00:00
17	SK텔레콤 제40기 정기주주총회	SK텔레콤	제40기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	서울특별시 중구 을지로 65	f	진행중	201289133	https://ir.sktelecom.com/agm/40	1	2025-03-31 09:00:00
18	KT 제42기 정기주주총회	KT	제42기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	경기 성남시 분당구 불정로 90	t	진행중	261113264	https://ir.kt.com/agm/42	2	2025-04-01 09:00:00
19	CJ제일제당 제17기 정기주주총회	CJ제일제당	제17기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	서울특별시 중구 동호로 330	f	진행중	15152844	https://ir.cj.co.kr/agm/17	3	2025-04-02 09:00:00
20	이마트 제13기 정기주주총회	이마트	제13기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	서울특별시 성동구 뚝섬로 377	t	진행중	27873328	https://ir.emart.com/agm/13	4	2025-04-03 09:00:00
21	대한항공 제62기 정기주주총회	대한항공	제62기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	서울특별시 강서구 하늘길 260	f	완료	353241469	https://ir.koreanair.com/agm/62	1	2025-04-04 09:00:00
22	HMM 제48기 정기주주총회	HMM	제48기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	서울특별시 영등포구 여의대로 108	t	완료	689034936	https://ir.hmm21.com/agm/48	2	2025-04-05 09:00:00
23	고려아연 제20기 정기주주총회	고려아연	제20기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	서울특별시 강남구 강남대로 542	f	완료	18868662	https://ir.koreazinc.co.kr/agm/20	3	2025-04-06 09:00:00
24	S-Oil 제48기 정기주주총회	S-Oil	제48기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	서울특별시 마포구 백범로 192	t	완료	112582881	https://ir.s-oil.com/agm/48	4	2025-04-07 09:00:00
25	한국전력공사 제63기 정기주주총회	한국전력공사	제63기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	전남 나주시 전력로 55	f	완료	641964077	https://ir.kepco.co.kr/agm/63	1	2025-04-08 09:00:00
26	넷마블 제12기 정기주주총회	넷마블	제12기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	서울특별시 구로구 디지털로 300	t	완료	86178873	https://ir.netmarble.com/agm/12	2	2025-04-09 09:00:00
27	HD현대 제2기 정기주주총회	HD현대	제2기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	경기 성남시 분당구 분당수서로 477	f	완료	75027582	https://ir.hd-hyundai.com/agm/2	3	2025-04-10 09:00:00
28	두산에너빌리티 제61기 정기주주총회	두산에너빌리티	제61기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	경남 창원시 성산구 두산볼보로 22	t	완료	638640003	https://ir.doosanenerbility.com/agm/61	4	2025-04-11 09:00:00
29	한화오션 제24기 정기주주총회	한화오션	제24기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	경남 거제시 거제대로 3370	f	완료	345094892	https://ir.hanwhaocean.com/agm/24	1	2025-04-12 09:00:00
30	미래에셋증권 제25기 정기주주총회	미래에셋증권	제25기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	서울특별시 중구 을지로5길 26	t	완료	452818984	https://ir.miraeasset.com/agm/25	2	2025-04-13 09:00:00
31	롯데케미칼 제48기 정기주주총회	롯데케미칼	제48기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	서울특별시 송파구 올림픽로 300	f	예정	34275596	https://ir.lottechem.com/agm/48	3	2025-04-14 09:00:00
32	한화에어로스페이스 제47기 정기주주총회	한화에어로스페이스	제47기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	경남 창원시 성산구 창원대로 1204	t	예정	50624029	https://ir.hanwhaaerospace.co.kr/agm/47	4	2025-04-15 09:00:00
33	SK이노베이션 제17기 정기주주총회	SK이노베이션	제17기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	서울특별시 종로구 종로 26	f	예정	92451369	https://ir.skinnovation.com/agm/17	1	2025-04-16 09:00:00
34	엔씨소프트 제27기 정기주주총회	엔씨소프트	제27기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	경기 성남시 분당구 대왕판교로644번길 12	t	예정	21954022	https://ir.ncsoft.com/agm/27	2	2025-04-17 09:00:00
35	아모레퍼시픽 제18기 정기주주총회	아모레퍼시픽	제18기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	서울특별시 용산구 한강대로 100	f	예정	58458113	https://ir.amorepacific.com/agm/18	3	2025-04-18 09:00:00
36	LG생활건강 제23기 정기주주총회	LG생활건강	제23기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	서울특별시 종로구 새문안로 58	t	예정	15619374	https://ir.lghnh.com/agm/23	4	2025-04-19 09:00:00
37	GS리테일 제53기 정기주주총회	GS리테일	제53기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	서울특별시 강남구 논현로 508	f	예정	96879901	https://ir.gsretail.com/agm/53	1	2025-04-20 09:00:00
38	한국가스공사 제41기 정기주주총회	한국가스공사	제41기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	대구광역시 동구 첨단로 120	t	예정	92147321	https://ir.kogas.or.kr/agm/41	2	2025-04-21 09:00:00
39	삼성중공업 제50기 정기주주총회	삼성중공업	제50기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	경남 거제시 장평3로 80	f	예정	823293026	https://ir.shi.samsung.co.kr/agm/50	3	2025-04-22 09:00:00
40	현대제철 제71기 정기주주총회	현대제철	제71기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	인천광역시 동구 중봉대로 63	t	예정	133165780	https://ir.hyundai-steel.com/agm/71	4	2025-04-23 09:00:00
41	삼성생명 제41기 정기주주총회	삼성생명	제41기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	서울특별시 서초구 서초대로74길 14	f	진행중	200000000	https://ir.samsunglife.com/agm/41	1	2025-04-24 09:00:00
42	SK바이오팜 제13기 정기주주총회	SK바이오팜	제13기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	경기 성남시 분당구 판교로 310	t	진행중	78313230	https://ir.skbp.com/agm/13	2	2025-04-25 09:00:00
43	카카오뱅크 제7기 정기주주총회	카카오뱅크	제7기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	경기 성남시 분당구 판교역로 231	f	진행중	475618330	https://ir.kakaobank.com/agm/7	3	2025-04-26 09:00:00
44	하이브 제19기 정기주주총회	하이브	제19기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	서울특별시 용산구 한강대로 42	t	진행중	41793740	https://ir.hybecorp.com/agm/19	4	2025-04-27 09:00:00
45	크래프톤 제17기 정기주주총회	크래프톤	제17기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	서울특별시 강남구 테헤란로 231	f	진행중	48943825	https://ir.krafton.com/agm/17	1	2025-04-28 09:00:00
46	삼성전기 제51기 정기주주총회	삼성전기	제51기 정기주주총회. 재무제표 승인 및 배당 결의의 건.	f	경기 수원시 영통구 삼성로 150	t	진행중	74694435	https://ir.sem.samsung.co.kr/agm/51	2	2025-04-29 09:00:00
47	LG이노텍 제22기 정기주주총회	LG이노텍	제22기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	t	서울특별시 강서구 마곡중앙10로 30	f	진행중	23668383	https://ir.lginnotek.com/agm/22	3	2025-04-30 09:00:00
48	포스코퓨처엠 제53기 정기주주총회	포스코퓨처엠	제53기 정기주주총회. 재무제표 승인 및 정관 일부 변경의 건.	f	경북 포항시 남구 신항로 80	t	진행중	77488030	https://ir.poscofuturem.com/agm/53	4	2025-05-01 09:00:00
49	두산밥캣 제13기 정기주주총회	두산밥캣	제13기 정기주주총회. 이사 보수한도 승인 및 사외이사 선임의 건.	t	인천광역시 동구 인중로 489	f	진행중	100236081	https://ir.doosanbobcat.com/agm/13	1	2025-05-02 09:00:00
50	한진칼 제11기 정기주주총회	한진칼	제11기 정기주주총회. 이사 선임 및 감사위원 선임의 건.	f	서울특별시 중구 서소문로 117	t	진행중	66886657	https://ir.hanjinkal.co.kr/agm/11	2	2025-05-03 09:00:00
51	제13기 삼성소프트웨어AI아카데미 온라인 주주총회	삼성전자	온라인주주총회 - 의사당 서비스 개시일	t	삼성화재 유성연수원	t	예정	0		478	2025-08-21 16:00:00
281	테스트70	테스트70	테스트70	t	테스트70	t	예정	0		1	2025-08-23 01:23:00
102	싸피 제 13기 정기주주총회	SSAFY	테스트10	t	테스트10	t	예정	0		3	2025-08-20 00:00:00
279	제 13기 SSAFY 스마트 주주총회 	SSAFY	본 제13기 SSAFY 스마트 주주총회는 주주 여러분의 적극적인 참여와 권리 행사를 통해 회사의 주요 의사결정을 투명하게 진행하고, 지속 가능한 성장을 위한 기반을 마련하고자 개최되었습니다. 특히, 새로운 임원 선임을 통해 리더십을 강화하고, 주주 제안 및 사전 질의를 통해 다양한 의견을 경청하여 회사의 발전 방향을 함께 모색하는 데 중점을 둡니다.	t	삼성화재 유성캠퍼스	t	예정	300000		4	2025-08-18 02:00:00
282	테스트80	테스트80	테스트80	t	테스트80	f	예정	0		1	2025-08-18 06:30:00
1	삼성전자 제55기 정기주주총회	삼성전자	제55기 정기주주총회. 재무제표 승인, 이사 선임, 정관변경 등의 안건이 상정됩니다.	t	경기 수원시 영통구 삼성로 130	t	예정	0		1	2025-03-15 00:00:00
\.


--
-- TOC entry 3611 (class 0 OID 17131)
-- Dependencies: 222
-- Data for Name: members; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.members (id, uuid, name, email, provider, role, created_at) FROM stdin;
2	kakao_4371697628	찬기	\N	kakao	ADMIN	2025-08-07 10:01:56.448199
281	naver_oLC81ed_d9GZhdIm1E0BX4_5g5W8dBkkDKL3QqQZfyc	임주빈	imjubing@naver.com	naver	USER	2025-08-08 06:24:50.191121
282	google_111552469355107888804	Juby	imjubing@gmail.com	google	USER	2025-08-08 06:25:05.458765
1	naver_D6sdeYBZtWSulvv2z_w3lUWvBmCH7F5pEMUMM_14OB4	김준혁	ricky1208@naver.com	naver	ADMIN	2025-08-07 09:47:24.756945
472	google_106677724272805755312	Intae In	inintae64@gmail.com	google	USER	2025-08-12 05:12:19.018646
4	google_107101440108964566387	조영빈	yo1234999@gmail.com	google	ADMIN	2025-08-07 01:32:16.068695
371	google_106174859178910591418	박준호	pjh199999@gmail.com	google	ADMIN	2025-08-12 01:39:59.445006
473	kakao_4394436491	선진	\N	kakao	ADMIN	2025-08-12 23:32:05.333117
474	kakao_4394511017	박준호	\N	kakao	USER	2025-08-13 00:45:03.139371
475	naver__AY-KlTyINz8KCn_221P_dycm8nX37Vp0CI-U4UaCV8	서일훈	tjdlfgns1234@naver.com	naver	USER	2025-08-13 03:54:11.900706
41	google_105428185085232494338	서일훈	epsilon907@gmail.com	google	ADMIN	2025-08-07 03:54:19.653225
476	google_108624620535819651049	김선진	rlatjswls111@gmail.com	google	ADMIN	2025-08-13 05:18:40.215605
477	google_116774512534151857068	[대전_5반_김찬기]	rlacksrl00@gmail.com	google	USER	2025-08-13 14:12:40.707708
3	kakao_4383080066	주빈	\N	kakao	ADMIN	2025-08-07 10:15:40.23739
478	kakao_4375093102	조영빈	\N	kakao	ADMIN	2025-08-13 15:10:03.796774
551	naver__c_Az4QMLPDVpzAAOtmo1b1GddaZODQqyhWvOtVcP-E	임주빈	joopni@naver.com	naver	USER	2025-08-16 03:46:23.246909
664	google_102719440375602672523	김준혁IT경영정보학과	1835017@pcu.ac.kr	google	USER	2025-08-16 15:41:24.061421
513	naver_lbRRoEP_39M6VCCM-RjFBsDH4gwchhBMpSx9rAGsI78	박준호	pjh19999@naver.com	naver	USER	2025-08-14 06:41:52.411517
514	google_110323146446838766833	이상현	megahawk88@gmail.com	google	USER	2025-08-14 06:46:55.630733
515	naver_rpPCyl1t1I9HM3TlDv4EcC4Ug8MOOinldSYK7_O2wyI	조영빈	yo12399@naver.com	naver	USER	2025-08-14 07:29:34.312117
516	naver_W8TKi-0CUb8Kcy18VsXkV971FkK3b017itr9S-UcYA0	김찬기	rlacksrl00@naver.com	naver	USER	2025-08-15 14:50:14.82034
\.


--
-- TOC entry 3629 (class 0 OID 17444)
-- Dependencies: 240
-- Data for Name: prequestion; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.prequestion (id, meeting_id, submitter_id, juju_num, question_title, question_content, file_name, file_path, status, reject_reason) FROM stdin;
1	1	2	A001	향후 3년간 주주환원 정책에 대한 질의	향후 3년간의 배당 및 자사주 매입 계획에 대해 구체적으로 설명해주십시오.	\N	\N	승인	\N
2	2	1	A005	향후 M&A 계획	회사의 인수합병 계획이 있는지 궁금합니다.	\N	\N	승인	\N
3	1	1	SH001	제목	내용	test.pdf	uploads/898c6953-e2d0-4f64-a941-af53890639d0_test.pdf	대기	\N
9	102	1	테스트10	테스트10	테스트10	test.pdf	uploads/5fb3dc70-53e6-4a55-8807-bf32e294a5da_test.pdf	승인	\N
25	279	41	김찬기	제2호 안건 '대표이사 손영재 선임의 건'에 대한 자격 및 역량 검증 요청	대표이사 후보로 추천된 손영재 씨에 대해 일부 주주들 사이에서 리더십, 경영 능력, 그리고 과거 실적 등 여러 측면에서 대표이사직을 수행하기에 자질이 부족하다는 우려가 제기되고 있습니다. 주주들은 손영재 후보의 구체적인 경영 비전, 위기관리 능력, 그리고 현재 회사의 당면 과제를 해결할 수 있는 실질적인 역량에 대해 심도 있는 설명을 요구합니다. 또한, 해당 우려에 대한 명확한 해명과 더불어 대표이사로서의 적합성을 증명할 수 있는 객관적인 자료 제시를 요청합니다.	\N	\N	대기	\N
\.


--
-- TOC entry 3627 (class 0 OID 17416)
-- Dependencies: 238
-- Data for Name: proposal; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.proposal (id, meeting_id, proposer_id, juju_num, proposal_title, proposal_summary, file_name, file_path, status, reject_reason) FROM stdin;
1	5	4	A007	신재생에너지 사업부 신설의 건	미래 성장 동력 확보를 위한 신재생에너지 사업부 신설을 제안합니다.	proposal_A007.pdf	/uploads/2102/proposal_A007.pdf	승인	\N
2	11	1	SH-001	테스트	테스트	test.txt	uploads/2ffec17c-f079-4e2b-87ad-327bd7f99a43_test.txt	대기	\N
9	102	1	테스트10	테스트10	테스트10	test.pdf	uploads/b527b197-c4c9-45f5-ad78-52abe39ea33e_test.pdf	승인	\N
15	102	1	100	테스트	테스트	test.pdf	uploads/2d0d1c13-657a-4c33-a413-02727bb132a9_test.pdf	반려	기각
3	1	1	SH-100	제목	내용	test.pdf	uploads/9dc05c84-212c-4fd7-89b7-cacb2faa36b2_test.pdf	반려	반려
28	279	41	서일훈	SSAFY 수료생의 삼성 계열사 채용 확대 및 연계 프로그램 구축 제안	현재 SSAFY 프로그램은 우수한 소프트웨어 및 AI 인재를 양성하고 있으나, 수료생들이 삼성의 다양한 계열사로 채용되는 데 있어 보다 직접적이고 체계적인 연계가 부족하다고 판단됩니다. 이에 삼성 계열사들이 SSAFY 수료생들을 우선적으로 고려하고, 채용 프로세스 내에서 SSAFY 교육 과정을 인정하는 등의 협력 체계를 구축하여 수료생들의 취업 기회를 확대할 것을 제안합니다. 이는 삼성에게는 우수 인재 확보를, SSAFY 수료생에게는 안정적인 진로를 제공하는 상호 이익이 될 것입니다.	\N	\N	승인	\N
\.


--
-- TOC entry 3613 (class 0 OID 17156)
-- Dependencies: 224
-- Data for Name: proxy; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.proxy (id, meeting_id, member_id, juju_num, nationality, notary_office, delegated_stocks, proxy_type, status, rejection_reason, submitted_at, approved_at, file_name, file_path) FROM stdin;
2	15	1	A005	대한민국	서초공증법인	50000	공증	승인	\N	2025-03-29 09:10:00	\N	proxy_A005_2112.pdf	/uploads/2112/proxy_A005_2112.pdf
5	1	1	string	string	string	0	공증	반려	증거불충분	2025-08-14 01:00:36.416204	\N	\N	\N
6	5	1	SH001	\N	\N	100	일반	대기	\N	2025-08-14 01:23:01.969528	\N	\N	\N
7	5	1	SH001	KOR	\N	100	공증	대기	\N	2025-08-14 01:23:30.609048	\N	\N	\N
513	279	515	김태희	대한민국	\N	159	일반	대기	\N	2025-08-17 00:00:00	\N	proxy_doc_4.pdf	./uploads/proxy_doc_4.pdf
514	279	515	이효리	대한민국	\N	108	일반	대기	\N	2025-08-17 00:00:00	\N	proxy_doc_4.pdf	./uploads/proxy_doc_4.pdf
515	279	515	안젤리나 졸리	외국	삼성 전자	190	공증	대기	\N	2025-08-17 00:00:00	\N	proxy_doc_4.pdf	./uploads/proxy_doc_4.pdf
16	102	1	SH-001	\N	\N	100	일반	승인	\N	2025-08-15 04:06:33.991714	2025-08-15 13:05:17.465765	\N	\N
17	102	1	SH001	테스트10	\N	100	공증	반려	반려	2025-08-15 04:06:53.972341	\N	\N	\N
26	102	1	SH-001	KOR	\N	100	공증	대기	\N	2025-08-15 14:29:21.629371	\N	\N	\N
4	21	477	A012	대한민국	전자위임	150000	일반	승인	\N	2025-04-04 08:50:00	\N	proxy_A001_2118.pdf	/uploads/2118/proxy_A001_2118.pdf
1	21	477	A011	대한민국	강남공증법인	95000	공증	승인	\N	2025-03-10 14:00:00	\N	proxy_doc_A007.pdf	/uploads/2101/proxy_doc_A007.pdf
3	21	477	A013	대한민국	\N	50000	일반	승인	\N	2025-04-03 10:15:00	\N	proxy_A005_2117.pdf	/uploads/2117/proxy_A005_2117.pdf
25	2	4	ee	e	\N	120	공증	반려	싫어	2025-08-15 13:09:50.020577	\N	\N	\N
\.


--
-- TOC entry 3614 (class 0 OID 17176)
-- Dependencies: 225
-- Data for Name: proxy_relationships; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.proxy_relationships (proxy_id, delegated_stocks, juju_num) FROM stdin;
1	95000	A005
2	50000	A001
3	50000	A001
4	150000	A005
513	159	조영빈
514	108	조영빈
515	190	조영빈
\.


--
-- TOC entry 3616 (class 0 OID 17235)
-- Dependencies: 227
-- Data for Name: related; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.related (id, agenda_id, meeting_id, submitter_id, juju_num, reason, file_name, file_path) FROM stdin;
75	244	281	1	SH001	이해관계자 신고	test60.pdf	uploads/176bd5f3-93a6-4796-9c8d-a5a3c7de9ade_test60.pdf
76	244	281	1	SH002	이해관계자 신고	test60.pdf	uploads/176bd5f3-93a6-4796-9c8d-a5a3c7de9ade_test60.pdf
77	244	281	1	SH003	이해관계자 신고	test60.pdf	uploads/176bd5f3-93a6-4796-9c8d-a5a3c7de9ade_test60.pdf
78	244	281	1	SH004	이해관계자 신고	test60.pdf	uploads/176bd5f3-93a6-4796-9c8d-a5a3c7de9ade_test60.pdf
79	244	281	1	SH006	이해관계자 신고	test60.pdf	uploads/176bd5f3-93a6-4796-9c8d-a5a3c7de9ade_test60.pdf
80	244	281	1	SH005	이해관계자 신고	test60.pdf	uploads/176bd5f3-93a6-4796-9c8d-a5a3c7de9ade_test60.pdf
1	34	12	281	A001	해당 안건의 후보자와 특수관계인에 해당함.	related_proof_A003.pdf	/uploads/2099/related_proof_A003.pdf
53	240	279	4	손영재	해당 안건의 후보자	test.pdf	uploads/b1a4ee27-5929-4ad9-9ac2-3b6dde91e6af_test.pdf
54	241	279	4	신승용	해당 안건의 후보자	test.pdf	uploads/b1a4ee27-5929-4ad9-9ac2-3b6dde91e6af_test.pdf
55	241	279	4	곽승준	해당 안건의 후보자	test.pdf	uploads/b1a4ee27-5929-4ad9-9ac2-3b6dde91e6af_test.pdf
\.


--
-- TOC entry 3621 (class 0 OID 17344)
-- Dependencies: 232
-- Data for Name: related_juju; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.related_juju (related_id, juju_num) FROM stdin;
\.


--
-- TOC entry 3625 (class 0 OID 17384)
-- Dependencies: 236
-- Data for Name: speaking_requests; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.speaking_requests (id, meeting_id, member_id, status, requested_at, approved_at, finished_at) FROM stdin;
1	13	1	승인	2025-03-27 10:15:00	\N	\N
3	11	371	거부	2025-08-13 08:53:48.496037	\N	\N
37	11	282	거부	2025-08-15 04:56:22.117965	\N	\N
4	46	474	종료	2025-08-13 16:39:28.741369	2025-08-13 16:40:07.32122	2025-08-13 16:40:14.519211
5	46	474	거부	2025-08-13 16:47:33.429138	\N	\N
6	46	371	거부	2025-08-13 16:48:09.355024	\N	\N
7	46	474	거부	2025-08-13 17:07:41.216136	\N	\N
8	46	474	거부	2025-08-13 17:12:37.419729	\N	\N
9	46	474	거부	2025-08-13 17:13:13.428005	\N	\N
10	46	474	거부	2025-08-13 17:13:20.510074	\N	\N
11	46	474	거부	2025-08-13 18:04:10.597136	\N	\N
12	46	474	거부	2025-08-13 18:05:26.000867	\N	\N
13	46	474	거부	2025-08-13 18:05:32.300416	\N	\N
14	46	474	거부	2025-08-13 18:05:39.447205	\N	\N
15	46	474	거부	2025-08-13 18:05:58.311923	\N	\N
16	11	371	거부	2025-08-14 00:33:02.906316	\N	\N
17	11	282	거부	2025-08-14 03:19:50.669542	\N	\N
18	11	474	거부	2025-08-14 03:20:30.273771	\N	\N
19	11	474	거부	2025-08-14 03:21:30.896228	\N	\N
20	11	474	거부	2025-08-14 03:22:51.290332	\N	\N
21	12	282	거부	2025-08-14 03:23:26.836911	\N	\N
38	11	282	거부	2025-08-15 04:56:30.43289	\N	\N
22	12	474	종료	2025-08-14 03:23:36.856399	2025-08-14 03:23:39.865198	2025-08-14 03:23:47.216146
39	11	282	거부	2025-08-15 04:56:42.554953	\N	\N
81	11	515	거부	2025-08-17 05:14:25.330744	2025-08-17 05:19:53.767857	\N
56	11	474	종료	2025-08-15 10:46:27.97541	2025-08-15 10:46:36.84918	2025-08-15 10:46:58.367973
29	11	514	거부	2025-08-14 06:47:24.467256	\N	\N
30	11	477	거부	2025-08-15 11:56:20.348728	\N	\N
31	11	477	거부	2025-08-15 11:58:19.915072	\N	\N
32	11	477	거부	2025-08-15 13:13:37.643647	\N	\N
23	12	282	거부	2025-08-14 03:24:14.793171	\N	\N
33	12	474	종료	2025-08-15 04:22:21.461974	2025-08-15 04:22:51.396636	2025-08-15 04:23:26.063798
34	11	474	거부	2025-08-15 13:31:59.44509	\N	\N
35	11	474	거부	2025-08-15 04:54:25.014978	\N	\N
57	11	475	종료	2025-08-15 13:12:53.594594	2025-08-15 14:23:20.933191	2025-08-15 14:23:22.46622
36	11	474	종료	2025-08-15 04:54:50.321171	2025-08-15 04:55:01.235114	2025-08-15 04:55:05.647056
2	13	281	거부	2025-03-27 10:16:00	\N	\N
40	13	474	거부	2025-08-15 14:41:10.720464	\N	\N
41	13	371	거부	2025-08-15 14:42:22.49331	\N	\N
42	13	371	거부	2025-08-15 14:43:35.24195	\N	\N
43	13	371	거부	2025-08-15 14:46:46.421112	\N	\N
44	13	371	거부	2025-08-15 14:52:03.295438	\N	\N
45	13	371	거부	2025-08-15 14:55:02.872853	\N	\N
46	13	371	거부	2025-08-15 15:04:39.921573	\N	\N
52	13	371	거부	2025-08-15 15:23:08.636496	\N	\N
53	13	371	거부	2025-08-15 15:34:52.980507	\N	\N
54	13	371	종료	2025-08-15 15:35:42.219122	2025-08-15 15:36:07.872537	2025-08-15 15:36:24.305471
55	13	371	거부	2025-08-15 15:36:03.970452	\N	\N
82	11	515	거부	2025-08-17 05:15:27.365312	2025-08-17 05:23:27.351377	\N
83	11	515	승인	2025-08-17 05:21:07.262957	2025-08-17 05:26:14.764912	\N
84	11	515	승인	2025-08-17 05:28:48.935741	2025-08-17 05:37:29.181776	\N
79	281	664	거부	2025-08-17 01:22:57.692331	2025-08-17 01:23:43.338937	\N
80	281	664	종료	2025-08-17 01:23:00.040956	2025-08-17 01:25:07.102963	2025-08-17 01:25:09.24048
85	11	474	승인	2025-08-17 05:38:09.131158	2025-08-17 05:38:23.095964	\N
58	11	474	종료	2025-08-15 15:26:22.178014	2025-08-16 06:20:07.24515	2025-08-17 05:39:13.382184
86	11	551	종료	2025-08-17 05:43:01.320561	2025-08-17 05:44:32.792615	2025-08-17 05:44:55.157915
88	11	515	승인	2025-08-17 06:50:09.940765	2025-08-17 06:50:43.590147	\N
89	11	515	거부	2025-08-17 06:50:42.80143	\N	\N
87	11	551	거부	2025-08-17 05:44:27.754684	\N	\N
90	11	282	종료	2025-08-17 08:46:08.811569	2025-08-17 08:55:26.801232	2025-08-17 08:56:00.428514
91	11	282	종료	2025-08-17 08:55:08.507027	2025-08-17 08:56:07.16773	2025-08-17 08:56:24.1762
\.


--
-- TOC entry 3620 (class 0 OID 17320)
-- Dependencies: 231
-- Data for Name: split_vote; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.split_vote (id, agenda_id, meeting_id, requester_id, juju_num, stocks, status, rejection_reason, requested_at, approved_at, file_name, file_path) FROM stdin;
2	11	5	4	A007	95000	반려	\N	2025-03-12 10:00:00	\N	split_vote_A007.pdf	/uploads/2102/split_vote_A007.pdf
3	1	1	475	string	0	대기	\N	2025-08-14 00:52:04.283726	\N	string	string
4	2	1	475	string	0	대기	\N	2025-08-14 00:52:04.333476	\N	string	string
5	3	1	475	string	0	대기	\N	2025-08-14 00:52:04.340305	\N	string	string
6	31	11	1	SH-001	100	대기	\N	2025-08-14 00:52:47.766912	\N	test.pdf	uploads/b4c6fa89-5589-45bd-8e6e-9678a653f521_test.pdf
7	32	11	1	SH-001	100	대기	\N	2025-08-14 00:52:47.771807	\N	test.pdf	uploads/b4c6fa89-5589-45bd-8e6e-9678a653f521_test.pdf
8	1	1	1	SH-100	100	대기	\N	2025-08-14 00:53:43.595149	\N	test.pdf	uploads/48ce137a-b0b0-4c75-b60b-85ed1de6962d_test.pdf
9	2	1	1	SH-100	100	대기	\N	2025-08-14 00:53:43.600098	\N	test.pdf	uploads/48ce137a-b0b0-4c75-b60b-85ed1de6962d_test.pdf
1	36	12	2	A001	150000	승인	\N	2025-03-15 11:00:00	\N	split_vote_A001.pdf	/uploads/2100/split_vote_A001.pdf
15	175	102	1	테스트10	100	승인	\N	2025-08-15 04:05:55.222744	2025-08-15 14:30:14.16793	test.pdf	uploads/d9d13042-0b6e-4aa5-805a-47e7be108eba_test.pdf
31	239	279	515	조영빈	200	대기	\N	2025-08-17 13:00:00	\N	split_vote_239.pdf	/uploads/split_vote_239.pdf
32	240	279	515	조영빈	200	대기	\N	2025-08-17 13:10:00	\N	split_vote_240.pdf	/uploads/split_vote_240.pdf
33	241	279	515	조영빈	200	대기	\N	2025-08-17 13:20:00	\N	split_vote_241.pdf	/uploads/split_vote_241.pdf
34	242	279	515	조영빈	200	대기	\N	2025-08-17 13:30:00	\N	split_vote_242.pdf	/uploads/split_vote_242.pdf
\.


--
-- TOC entry 3609 (class 0 OID 17098)
-- Dependencies: 220
-- Data for Name: split_vote_relationships; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.split_vote_relationships (split_vote_id, juju_num) FROM stdin;
1	A001
2	A005
\.


--
-- TOC entry 3631 (class 0 OID 17477)
-- Dependencies: 242
-- Data for Name: vote; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.vote (id, meeting_id, agenda_id, member_id, approval, opposite, abstain, created_at) FROM stdin;
1	21	61	1	50000	0	0	2025-04-04 10:30:00
2	21	62	1	50000	0	0	2025-04-04 10:31:00
3	21	63	1	0	50000	0	2025-04-04 10:32:00
5	21	62	2	100	50	10	2025-08-14 16:38:07.374646
7	\N	\N	\N	0	150000	0	2025-08-15 23:55:37.197964
9	12	36	474	100000	50000	30000	2025-08-15 23:59:17.457553
8	\N	\N	\N	100000	50000	0	2025-08-15 23:58:58.083929
11	12	36	477	0	0	1	2025-08-16 20:12:56.60668
83	12	35	477	1	0	0	2025-08-17 01:09:45.895274
6	12	35	474	0	180000	0	2025-08-17 17:05:01.737076
87	12	34	474	0	0	180000	2025-08-17 17:05:10.356957
\.


--
-- TOC entry 3632 (class 0 OID 17505)
-- Dependencies: 243
-- Data for Name: vote_result; Type: TABLE DATA; Schema: public; Owner: uisadang
--

COPY public.vote_result (agenda_id, approval, opposite, abstain, quorum, attend_stocks, vote_stocks) FROM stdin;
61	50000	0	0	353241469	375000	50000
62	50000	0	0	353241469	375000	50000
63	0	50000	0	353241469	375000	50000
1	0	0	0	1000	0	0
31	0	0	0	1000	0	0
32	0	0	0	1000	0	0
33	0	0	0	1000	0	0
36	100000	50000	30001	0	0	180001
35	180001	0	0	0	0	180001
34	180000	360000	180000	1000	0	720000
\.


--
-- TOC entry 3653 (class 0 OID 0)
-- Dependencies: 244
-- Name: additional_documents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.additional_documents_id_seq', 30, true);


--
-- TOC entry 3654 (class 0 OID 0)
-- Dependencies: 216
-- Name: agenda_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.agenda_id_seq', 246, true);


--
-- TOC entry 3655 (class 0 OID 0)
-- Dependencies: 228
-- Name: juju_list_file_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.juju_list_file_id_seq', 44, true);


--
-- TOC entry 3656 (class 0 OID 0)
-- Dependencies: 233
-- Name: juju_list_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.juju_list_id_seq', 139, true);


--
-- TOC entry 3657 (class 0 OID 0)
-- Dependencies: 214
-- Name: meetings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.meetings_id_seq', 282, true);


--
-- TOC entry 3658 (class 0 OID 0)
-- Dependencies: 221
-- Name: members_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.members_id_seq', 664, true);


--
-- TOC entry 3659 (class 0 OID 0)
-- Dependencies: 239
-- Name: prequestion_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.prequestion_id_seq', 25, true);


--
-- TOC entry 3660 (class 0 OID 0)
-- Dependencies: 237
-- Name: proposal_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.proposal_id_seq', 28, true);


--
-- TOC entry 3661 (class 0 OID 0)
-- Dependencies: 223
-- Name: proxy_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.proxy_id_seq', 515, true);


--
-- TOC entry 3662 (class 0 OID 0)
-- Dependencies: 226
-- Name: related_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.related_id_seq', 80, true);


--
-- TOC entry 3663 (class 0 OID 0)
-- Dependencies: 235
-- Name: speaking_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.speaking_requests_id_seq', 91, true);


--
-- TOC entry 3664 (class 0 OID 0)
-- Dependencies: 230
-- Name: split_vote_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.split_vote_id_seq', 34, true);


--
-- TOC entry 3665 (class 0 OID 0)
-- Dependencies: 241
-- Name: vote_id_seq; Type: SEQUENCE SET; Schema: public; Owner: uisadang
--

SELECT pg_catalog.setval('public.vote_id_seq', 93, true);


--
-- TOC entry 3430 (class 2606 OID 18253)
-- Name: additional_documents additional_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.additional_documents
    ADD CONSTRAINT additional_documents_pkey PRIMARY KEY (id);


--
-- TOC entry 3392 (class 2606 OID 17609)
-- Name: agenda agenda_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.agenda
    ADD CONSTRAINT agenda_pkey PRIMARY KEY (id);


--
-- TOC entry 3410 (class 2606 OID 17647)
-- Name: juju_list_file juju_list_file_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.juju_list_file
    ADD CONSTRAINT juju_list_file_pkey PRIMARY KEY (id);


--
-- TOC entry 3416 (class 2606 OID 17638)
-- Name: juju_list juju_list_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.juju_list
    ADD CONSTRAINT juju_list_pkey PRIMARY KEY (id);


--
-- TOC entry 3390 (class 2606 OID 17663)
-- Name: meetings meetings_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_pkey PRIMARY KEY (id);


--
-- TOC entry 3400 (class 2606 OID 17764)
-- Name: members members_email_key; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_email_key UNIQUE (email);


--
-- TOC entry 3402 (class 2606 OID 17722)
-- Name: members members_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_pkey PRIMARY KEY (id);


--
-- TOC entry 3396 (class 2606 OID 16847)
-- Name: agenda_juju pk_agenda_juju; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.agenda_juju
    ADD CONSTRAINT pk_agenda_juju PRIMARY KEY (member_id, meeting_id, agenda_id);


--
-- TOC entry 3394 (class 2606 OID 16792)
-- Name: meeting_juju pk_meeting_juju; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.meeting_juju
    ADD CONSTRAINT pk_meeting_juju PRIMARY KEY (member_id, meeting_id);


--
-- TOC entry 3406 (class 2606 OID 17180)
-- Name: proxy_relationships pk_proxy_relationship; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proxy_relationships
    ADD CONSTRAINT pk_proxy_relationship PRIMARY KEY (proxy_id);


--
-- TOC entry 3422 (class 2606 OID 17769)
-- Name: prequestion prequestion_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.prequestion
    ADD CONSTRAINT prequestion_pkey PRIMARY KEY (id);


--
-- TOC entry 3420 (class 2606 OID 17778)
-- Name: proposal proposal_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proposal
    ADD CONSTRAINT proposal_pkey PRIMARY KEY (id);


--
-- TOC entry 3404 (class 2606 OID 17787)
-- Name: proxy proxy_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proxy
    ADD CONSTRAINT proxy_pkey PRIMARY KEY (id);


--
-- TOC entry 3414 (class 2606 OID 17348)
-- Name: related_juju related_juju_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.related_juju
    ADD CONSTRAINT related_juju_pkey PRIMARY KEY (related_id);


--
-- TOC entry 3408 (class 2606 OID 17801)
-- Name: related related_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.related
    ADD CONSTRAINT related_pkey PRIMARY KEY (id);


--
-- TOC entry 3418 (class 2606 OID 17815)
-- Name: speaking_requests speaking_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.speaking_requests
    ADD CONSTRAINT speaking_requests_pkey PRIMARY KEY (id);


--
-- TOC entry 3412 (class 2606 OID 17822)
-- Name: split_vote split_vote_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.split_vote
    ADD CONSTRAINT split_vote_pkey PRIMARY KEY (id);


--
-- TOC entry 3398 (class 2606 OID 17102)
-- Name: split_vote_relationships split_vote_relationships_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.split_vote_relationships
    ADD CONSTRAINT split_vote_relationships_pkey PRIMARY KEY (split_vote_id);


--
-- TOC entry 3424 (class 2606 OID 17488)
-- Name: vote uq_vote_member_meeting_agenda; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.vote
    ADD CONSTRAINT uq_vote_member_meeting_agenda UNIQUE (member_id, meeting_id, agenda_id);


--
-- TOC entry 3426 (class 2606 OID 17486)
-- Name: vote vote_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.vote
    ADD CONSTRAINT vote_pkey PRIMARY KEY (id);


--
-- TOC entry 3428 (class 2606 OID 17515)
-- Name: vote_result vote_result_pkey; Type: CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.vote_result
    ADD CONSTRAINT vote_result_pkey PRIMARY KEY (agenda_id);


--
-- TOC entry 3433 (class 2606 OID 17830)
-- Name: agenda_juju fk7270m3c08irxahxhto02oofli; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.agenda_juju
    ADD CONSTRAINT fk7270m3c08irxahxhto02oofli FOREIGN KEY (meeting_id) REFERENCES public.meetings(id);


--
-- TOC entry 3459 (class 2606 OID 18254)
-- Name: additional_documents fk_additional_documents_meeting; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.additional_documents
    ADD CONSTRAINT fk_additional_documents_meeting FOREIGN KEY (meeting_id) REFERENCES public.meetings(id);


--
-- TOC entry 3460 (class 2606 OID 18259)
-- Name: additional_documents fk_additional_documents_member; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.additional_documents
    ADD CONSTRAINT fk_additional_documents_member FOREIGN KEY (member_id) REFERENCES public.members(id);


--
-- TOC entry 3434 (class 2606 OID 17610)
-- Name: agenda_juju fk_agenda_juju_agenda; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.agenda_juju
    ADD CONSTRAINT fk_agenda_juju_agenda FOREIGN KEY (agenda_id) REFERENCES public.agenda(id) ON DELETE CASCADE;


--
-- TOC entry 3435 (class 2606 OID 16848)
-- Name: agenda_juju fk_agenda_juju_meeting_juju; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.agenda_juju
    ADD CONSTRAINT fk_agenda_juju_meeting_juju FOREIGN KEY (member_id, meeting_id) REFERENCES public.meeting_juju(member_id, meeting_id) ON DELETE CASCADE;


--
-- TOC entry 3449 (class 2606 OID 17648)
-- Name: juju_list fk_juju_list_file; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.juju_list
    ADD CONSTRAINT fk_juju_list_file FOREIGN KEY (juju_list_file_id) REFERENCES public.juju_list_file(id) ON DELETE CASCADE;


--
-- TOC entry 3443 (class 2606 OID 17684)
-- Name: juju_list_file fk_juju_list_file_to_meetings; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.juju_list_file
    ADD CONSTRAINT fk_juju_list_file_to_meetings FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3444 (class 2606 OID 17733)
-- Name: juju_list_file fk_juju_list_file_to_members; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.juju_list_file
    ADD CONSTRAINT fk_juju_list_file_to_members FOREIGN KEY (submitter_id) REFERENCES public.members(id) ON DELETE SET NULL;


--
-- TOC entry 3431 (class 2606 OID 17664)
-- Name: agenda fk_meeting; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.agenda
    ADD CONSTRAINT fk_meeting FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3450 (class 2606 OID 17694)
-- Name: juju_list fk_meeting; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.juju_list
    ADD CONSTRAINT fk_meeting FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3432 (class 2606 OID 17669)
-- Name: meeting_juju fk_meeting_juju_meeting; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.meeting_juju
    ADD CONSTRAINT fk_meeting_juju_meeting FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3455 (class 2606 OID 17709)
-- Name: prequestion fk_prequestion_to_meetings; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.prequestion
    ADD CONSTRAINT fk_prequestion_to_meetings FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3456 (class 2606 OID 17753)
-- Name: prequestion fk_prequestion_to_members; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.prequestion
    ADD CONSTRAINT fk_prequestion_to_members FOREIGN KEY (submitter_id) REFERENCES public.members(id) ON DELETE SET NULL;


--
-- TOC entry 3453 (class 2606 OID 17704)
-- Name: proposal fk_proposal_to_meetings; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proposal
    ADD CONSTRAINT fk_proposal_to_meetings FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3454 (class 2606 OID 17748)
-- Name: proposal fk_proposal_to_members; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proposal
    ADD CONSTRAINT fk_proposal_to_members FOREIGN KEY (proposer_id) REFERENCES public.members(id) ON DELETE CASCADE;


--
-- TOC entry 3437 (class 2606 OID 17674)
-- Name: proxy fk_proxies_on_meeting; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proxy
    ADD CONSTRAINT fk_proxies_on_meeting FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3438 (class 2606 OID 17723)
-- Name: proxy fk_proxies_on_member; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proxy
    ADD CONSTRAINT fk_proxies_on_member FOREIGN KEY (member_id) REFERENCES public.members(id) ON DELETE SET NULL;


--
-- TOC entry 3439 (class 2606 OID 17788)
-- Name: proxy_relationships fk_proxy; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.proxy_relationships
    ADD CONSTRAINT fk_proxy FOREIGN KEY (proxy_id) REFERENCES public.proxy(id);


--
-- TOC entry 3440 (class 2606 OID 17615)
-- Name: related fk_related_to_agendas; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.related
    ADD CONSTRAINT fk_related_to_agendas FOREIGN KEY (agenda_id) REFERENCES public.agenda(id) ON DELETE CASCADE;


--
-- TOC entry 3441 (class 2606 OID 17679)
-- Name: related fk_related_to_meetings; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.related
    ADD CONSTRAINT fk_related_to_meetings FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3442 (class 2606 OID 17728)
-- Name: related fk_related_to_users; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.related
    ADD CONSTRAINT fk_related_to_users FOREIGN KEY (submitter_id) REFERENCES public.members(id) ON DELETE SET NULL;


--
-- TOC entry 3451 (class 2606 OID 17699)
-- Name: speaking_requests fk_speaking_request_meeting; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.speaking_requests
    ADD CONSTRAINT fk_speaking_request_meeting FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3452 (class 2606 OID 17743)
-- Name: speaking_requests fk_speaking_request_member; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.speaking_requests
    ADD CONSTRAINT fk_speaking_request_member FOREIGN KEY (member_id) REFERENCES public.members(id) ON DELETE CASCADE;


--
-- TOC entry 3445 (class 2606 OID 17620)
-- Name: split_vote fk_split_vote_to_agenda; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.split_vote
    ADD CONSTRAINT fk_split_vote_to_agenda FOREIGN KEY (agenda_id) REFERENCES public.agenda(id) ON DELETE CASCADE;


--
-- TOC entry 3446 (class 2606 OID 17689)
-- Name: split_vote fk_split_vote_to_meetings; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.split_vote
    ADD CONSTRAINT fk_split_vote_to_meetings FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON DELETE CASCADE;


--
-- TOC entry 3447 (class 2606 OID 17738)
-- Name: split_vote fk_split_vote_to_members; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.split_vote
    ADD CONSTRAINT fk_split_vote_to_members FOREIGN KEY (requester_id) REFERENCES public.members(id) ON DELETE CASCADE;


--
-- TOC entry 3457 (class 2606 OID 17489)
-- Name: vote fk_vote_agenda_juju; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.vote
    ADD CONSTRAINT fk_vote_agenda_juju FOREIGN KEY (member_id, meeting_id, agenda_id) REFERENCES public.agenda_juju(member_id, meeting_id, agenda_id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3436 (class 2606 OID 17845)
-- Name: split_vote_relationships fkis9bbs61pfpuccq8orw822ec; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.split_vote_relationships
    ADD CONSTRAINT fkis9bbs61pfpuccq8orw822ec FOREIGN KEY (split_vote_id) REFERENCES public.split_vote(id);


--
-- TOC entry 3448 (class 2606 OID 17802)
-- Name: related_juju related_juju_related_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.related_juju
    ADD CONSTRAINT related_juju_related_id_fkey FOREIGN KEY (related_id) REFERENCES public.related(id);


--
-- TOC entry 3458 (class 2606 OID 17625)
-- Name: vote_result vote_result_agenda_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: uisadang
--

ALTER TABLE ONLY public.vote_result
    ADD CONSTRAINT vote_result_agenda_id_fkey FOREIGN KEY (agenda_id) REFERENCES public.agenda(id) ON DELETE CASCADE;


-- Completed on 2025-08-17 18:10:51

--
-- PostgreSQL database dump complete
--

