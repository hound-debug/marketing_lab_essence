'use client';

import { useEffect, useState, type MouseEvent } from 'react';
// TODO(시드): 운영 프론트의 styled와 typography 실제 import 경로로 교체.
import { styled } from '@/styles';

/** 「자세히」·알림함 랜딩: 고객 공개 개인정보 처리방침(개정본을 이 주소에 게시). */
export const DEFAULT_PRIVACY_POLICY_URL = 'https://n.zaritalk.com/e7c27ba4657d4976aed8a46fa06fd7ff';

export const PRIVACY_NOTICE_BANNER_SEEN_KEY = 'privacy_notice_20261210_banner_seen';
const SIGNUP_CUTOFF = Date.parse('2026-12-10T00:00:00+09:00');
const ENDS_AT = Date.parse('2027-01-01T00:00:00+09:00');
const MAX_TIMEOUT = 2_147_483_647;
const seenInMemory = new Set<string>();

type PrivacyNoticeBannerOptions = {
  isLoggedIn: boolean;
  accountId: string | null;
  /** 가입 시각과 실제 배포 시각. 시간대 오프셋을 포함한 ISO 8601. */
  joinedAt: string | null;
  deployedAt: string;
  /** 현재 accountId의 서버 상태. 조회 중이거나 조회 실패 시 null. */
  serverSeen: boolean | null;
  /** 계정별 확인을 요청 큐에 넣습니다. 정책 페이지 이동 중에도 보존되어야 합니다. */
  recordSeen: (accountId: string) => void;
};

type PrivacyNoticeBannerProps = PrivacyNoticeBannerOptions & {
  PRIVACY_POLICY_URL?: string;
};

function readSeenAccounts(): string[] {
  try {
    const stored: unknown = JSON.parse(
      window.localStorage.getItem(PRIVACY_NOTICE_BANNER_SEEN_KEY) ?? '[]',
    );
    return Array.isArray(stored)
      ? stored.filter((value): value is string => typeof value === 'string')
      : [];
  } catch {
    return [];
  }
}

export function usePrivacyNoticeBanner({
  isLoggedIn,
  accountId,
  joinedAt,
  deployedAt,
  serverSeen,
  recordSeen,
}: PrivacyNoticeBannerOptions) {
  const startsAt = Date.parse(deployedAt);
  const joinedAtTime = joinedAt === null ? NaN : Date.parse(joinedAt);
  const isEligible =
    isLoggedIn &&
    Boolean(accountId) &&
    joinedAtTime < SIGNUP_CUTOFF &&
    Number.isFinite(startsAt) &&
    startsAt < ENDS_AT &&
    serverSeen === false;

  const [openFor, setOpenFor] = useState<string | null>(null);

  useEffect(() => {
    if (!isEligible || !accountId) {
      setOpenFor(null);
      return;
    }

    const currentAccountId = accountId;
    let timer: number | undefined;
    function syncNotice() {
      window.clearTimeout(timer);
      const now = Date.now();
      const shouldShow =
        now >= startsAt &&
        now < ENDS_AT &&
        !seenInMemory.has(currentAccountId) &&
        !readSeenAccounts().includes(currentAccountId);
      setOpenFor(shouldShow ? currentAccountId : null);

      const nextBoundary = now < startsAt ? startsAt : ENDS_AT;
      if (now < nextBoundary) {
        timer = window.setTimeout(syncNotice, Math.min(nextBoundary - now, MAX_TIMEOUT));
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key === PRIVACY_NOTICE_BANNER_SEEN_KEY || event.key === null) syncNotice();
    }

    syncNotice();
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', syncNotice);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', syncNotice);
    };
  }, [accountId, isEligible, startsAt]);

  const open =
    isEligible &&
    openFor !== null &&
    openFor === accountId &&
    Date.now() >= startsAt &&
    Date.now() < ENDS_AT;

  function dismiss() {
    if (!open || !accountId || seenInMemory.has(accountId)) return;

    seenInMemory.add(accountId);
    setOpenFor(null);

    try {
      const seenAccounts = new Set(readSeenAccounts());
      seenAccounts.add(accountId);
      window.localStorage.setItem(PRIVACY_NOTICE_BANNER_SEEN_KEY, JSON.stringify([...seenAccounts]));
    } catch {
      // 저장소가 제한된 웹뷰에서도 현재 화면에서는 바로 닫습니다.
    }

    recordSeen(accountId);
  }

  return { open, dismiss };
}

export const PRIVACY_NOTICE_INBOX = {
  title: '개인정보 처리방침 개정 안내',
  body: '12월 10일부터 개인정보 처리방침이 일부 바뀌어요. 광고 효과 확인에 필요한 정보만, 원래 내용을 알아볼 수 없게 바꿔서 광고 파트너사(메타·카카오·구글)에 맡겨요. 원하지 않으시면 고객센터로 말씀해 주세요.',
} as const;

const Region = styled('aside', {
  containerType: 'inline-size',
  backgroundColor: '$primary03',
});

const BannerRow = styled('div', {
  display: 'flex',
  alignItems: 'center',
  boxSizing: 'border-box',
  maxWidth: 960,
  height: 48,
  marginInline: 'auto',
  paddingInline: '12px 4px',
  color: '$black',
  fontSize: 13,
  lineHeight: '18px',
  letterSpacing: '-0.01em',
  whiteSpace: 'nowrap',
});

const Message = styled('span', {
  flex: '1 1 auto',
  minWidth: 0,
  marginInlineEnd: 8,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const FullCopy = styled('span', {
  '@container (max-width: 360px)': { display: 'none' },
});

const ShortCopy = styled('span', {
  display: 'none',
  '@container (max-width: 360px)': { display: 'inline' },
});

const Details = styled('a', {
  display: 'inline-flex',
  flex: '0 0 auto',
  alignItems: 'center',
  minHeight: 44,
  color: '$deep-blue',
  fontWeight: 500,
  textDecoration: 'underline',
  textUnderlineOffset: 3,
  '&:focus-visible': { outlineStyle: 'solid', outlineWidth: 2, outlineColor: '$primary01', outlineOffset: -2 },
});

const Close = styled('button', {
  display: 'grid',
  placeItems: 'center',
  flex: '0 0 44px',
  height: 44,
  border: 0,
  padding: 0,
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  '&:focus-visible': { outlineStyle: 'solid', outlineWidth: 2, outlineColor: '$primary01', outlineOffset: -2 },
});

export function PrivacyNoticeBanner({
  PRIVACY_POLICY_URL = DEFAULT_PRIVACY_POLICY_URL,
  ...options
}: PrivacyNoticeBannerProps) {
  const { open, dismiss } = usePrivacyNoticeBanner(options);
  if (!open) return null;

  return (
    <Region aria-label={PRIVACY_NOTICE_INBOX.title}>
      <BannerRow>
        <Message>
          <FullCopy>개인정보 처리방침이 12월 10일부터 일부 바뀌어요</FullCopy>
          <ShortCopy>처리방침이 12/10부터 일부 바뀌어요</ShortCopy>
        </Message>
        <Details
          href={PRIVACY_POLICY_URL}
          onClick={dismiss}
          onAuxClick={(event: MouseEvent<HTMLAnchorElement>) => {
            if (event.button === 1) dismiss();
          }}
        >
          자세히
        </Details>
        <Close type="button" aria-label="개인정보 처리방침 안내 닫기" onClick={dismiss}>
          {/* TODO(시드): 회사 24/close 아이콘의 실제 import로 교체. */}
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </Close>
      </BannerRow>
    </Region>
  );
}
