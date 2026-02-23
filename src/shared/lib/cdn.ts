export const resolveUrl = (path: string) => {
  // [핵심] DB에 슬래시가 있든 없든 다 떼버리고 깔끔하게 합치기
  // path가 "/users/..."로 오든 "users/..."로 오든 상관없이 처리됨
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;

  return `${import.meta.env.VITE_IMAGE_BASE_URL}${cleanPath}`;
};
