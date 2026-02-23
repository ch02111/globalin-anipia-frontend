export const formatUtcToLocal = (utcDateString: string | null | undefined) => {
  if (!utcDateString) {
    return { date: "-", dateTime: "-" };
  }

  // 🚨 핵심: 끝에 'Z'가 없으면 붙여줍니다.
  // 예: "2024-02-10T10:00:00" -> "2024-02-10T10:00:00Z"
  const safeDateString = utcDateString.endsWith("Z")
    ? utcDateString
    : `${utcDateString}Z`;

  // 이제 브라우저는 이걸 UTC로 인식하고, 시스템 시간대로 자동 변환합니다.
  const date = new Date(safeDateString);

  // 포맷팅
  const formattedDate = new Intl.DateTimeFormat("ja-JP", {
    dateStyle: "long",
  }).format(date);

  const formattedDateTime = new Intl.DateTimeFormat("ja-JP", {
    dateStyle: "long",
    timeStyle: "medium",
    hour12: false,
  }).format(date);

  return { date: formattedDate, dateTime: formattedDateTime };
};
