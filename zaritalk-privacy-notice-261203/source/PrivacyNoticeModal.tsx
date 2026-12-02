'use client';

import { useEffect, useState } from 'react';
// TODO(시드): 실제 경로. 서비스 BottomSheet를 쓸 경우 아래 v1 슬롯을 Container/Contents에 연결.
import { BottomSheet, Button, Dialog } from '@/components/ui';

const SEEN_KEY = 'privacy_notice_20261210_seen';
const ENDS_AT = Date.parse('2027-01-01T00:00:00+09:00');
const MAX_TIMEOUT = 2_147_483_647;
const TITLE = '개인정보 처리방침이 바뀌어요';
const DESCRIPTION =
  '12월 10일부터 광고 성과 측정을 위해 메타·카카오·구글에 암호화한 정보를 맡겨요. 바뀐 내용은 처리방침에서 확인할 수 있어요.';
const DETAILS_LABEL = '자세히 보기';
const CLOSE_LABEL = '닫기';

const seenInMemory = new Set<string>();

type PrivacyNoticeOptions = {
  isLoggedIn: boolean;
  accountId: string | null;
  memberType: string | null;
  /** 배포 시각. 시간대 오프셋을 붙인 ISO 8601 문자열. */
  deployedAt: string;
};

type PrivacyNoticeModalProps = PrivacyNoticeOptions & {
  /** 앱 웹뷰와 모바일 웹에서는 true. */
  isMobile: boolean;
  PRIVACY_POLICY_URL: string;
};

function readSeenAccounts(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(SEEN_KEY) ?? '[]');
    return Array.isArray(stored)
      ? stored.filter((value): value is string => typeof value === 'string')
      : [];
  } catch {
    return [];
  }
}

export function usePrivacyNotice({
  isLoggedIn,
  accountId,
  memberType,
  deployedAt,
}: PrivacyNoticeOptions) {
  const startsAt = Date.parse(deployedAt);
  const isEligible =
    isLoggedIn && Boolean(accountId) && (memberType === 'LESSOR' || memberType === 'LESSEE');
  const [openFor, setOpenFor] = useState<string | null>(null);

  useEffect(() => {
    if (!isEligible || !accountId || !Number.isFinite(startsAt) || startsAt >= ENDS_AT) {
      setOpenFor(null);
      return;
    }

    let timer: number | undefined;
    function syncNotice() {
      window.clearTimeout(timer);
      const now = Date.now();
      const visible =
        accountId !== null &&
        now >= startsAt &&
        now < ENDS_AT &&
        !seenInMemory.has(accountId) &&
        !readSeenAccounts().includes(accountId);
      setOpenFor(visible ? accountId : null);

      const nextBoundary = now < startsAt ? startsAt : ENDS_AT;
      if (now < nextBoundary) {
        timer = window.setTimeout(syncNotice, Math.min(nextBoundary - now, MAX_TIMEOUT));
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key === SEEN_KEY || event.key === null) syncNotice();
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

  function dismiss() {
    if (!isEligible || !accountId) return;
    seenInMemory.add(accountId);
    setOpenFor(null);

    try {
      const seenAccounts = new Set(readSeenAccounts());
      seenAccounts.add(accountId);
      window.localStorage.setItem(SEEN_KEY, JSON.stringify([...seenAccounts]));
    } catch {
      // 저장소를 사용할 수 없는 웹뷰에서는 현재 페이지 세션 안에서만 닫힘을 유지합니다.
    }
  }

  return { open: isEligible && openFor !== null && openFor === accountId, dismiss };
}

export function PrivacyNoticeModal({
  isMobile,
  PRIVACY_POLICY_URL,
  ...notice
}: PrivacyNoticeModalProps) {
  const { open, dismiss } = usePrivacyNotice(notice);

  function showDetails() {
    dismiss();
    window.location.assign(PRIVACY_POLICY_URL);
  }

  const effectiveDate = (
    <p className="text-caption-1 text-secondary">
      시행일 <time dateTime="2026-12-10">2026년 12월 10일</time>
    </p>
  );

  if (isMobile) {
    return (
      <BottomSheet
        open={open}
        title={TITLE}
        description={DESCRIPTION}
        showClose
        onClose={dismiss}
        footer={
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" variant="secondary" block onClick={dismiss}>
              {CLOSE_LABEL}
            </Button>
            <Button size="lg" variant="primary" block onClick={showDetails}>
              {DETAILS_LABEL}
            </Button>
          </div>
        }
      >
        {effectiveDate}
      </BottomSheet>
    );
  }

  return (
    <Dialog
      open={open}
      title={TITLE}
      description={DESCRIPTION}
      cancelLabel={CLOSE_LABEL}
      confirmLabel={DETAILS_LABEL}
      onClose={dismiss}
      onConfirm={showDetails}
    >
      {effectiveDate}
    </Dialog>
  );
}
