import { useUser } from "@/hooks/useUser";
import { useEffect, useRef, useState } from "react"; // useRef 추가
import { Link, useSearchParams } from "react-router-dom";
import api from "../utils/axiosInterceptor";

type Status = "verifying" | "success" | "error";

const EmailVerify = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<Status>("verifying");
  const [message, setMessage] = useState("メール認証を処理しています...");
  const { setToken, logout } = useUser();

  // ⭐️ 핵심: API 호출 여부를 저장할 Ref 생성
  // 렌더링을 유발하지 않고 즉시 값을 변경할 수 있습니다.
  const isRun = useRef(false);

  useEffect(() => {
    const verifyEmail = async () => {
      const userId = searchParams.get("userId");
      const code = searchParams.get("code");

      // 1. 이미 실행된 적이 있다면 함수를 즉시 종료 (중복 호출 방지)
      if (isRun.current) return;

      // 2. 실행되었다고 마킹 (이 줄 아래로는 딱 1번만 실행됨)
      isRun.current = true;

      if (!userId || !code) {
        setStatus("error");
        setMessage(
          "間違ったリンクです。もう一度メールのリンクを確認してください。",
        );
        return;
      }

      try {
        // --- 1단계: 인증 요청 ---
        await api.post("/auth/verify-email", {
          userId: Number(userId),
          authCode: code,
        });

        // --- 2단계: 토큰 재발급 (자동 로그인) ---
        try {
          const { data } = await api.post<{ accessToken: string }>(
            "/auth/reissue",
          );
          setToken(data.accessToken);
          setStatus("success");
          setMessage("メール認証が成功し、自動的にログインされました。");
        } catch {
          // 토큰 재발급 실패 (하지만 인증은 성공함)
          logout();
          setStatus("error"); // 혹은 success로 두고 메시지만 다르게 줄 수도 있음
          setMessage(
            "メール認証は成功しましたが、自動ログインに失敗しました。再度ログインしてください。",
          );
        }
      } catch (error) {
        // 이미 처리가 끝난 후(Strict Mode 등)라면 무시하거나 에러 처리
        console.error(error);
        setStatus("error");
        setMessage(
          "メール認証に失敗しました。無効または期限切れのリンクの可能性があります。",
        );
      }
    };

    void verifyEmail();

    // 의존성 배열에서 searchParams 등을 유지해도 useRef 덕분에 안전함
  }, [searchParams, setToken, logout]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <div className="max-w-md w-full bg-white p-8 text-center rounded-lg shadow-lg">
        {status === "verifying" && (
          <>
            <h2 className="text-2xl font-bold mb-4 text-text-main animate-pulse">
              メール認証中...
            </h2>
            <p className="text-text-sub mb-6">{message}</p>
          </>
        )}
        {status === "success" && (
          <>
            <h2 className="text-2xl font-bold mb-4 text-green-600">
              インストール完了
            </h2>
            <p className="text-text-sub mb-8">{message}</p>
            <Link
              to="/mypage"
              className="inline-block w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md transition-colors"
            >
              マイページへ移動
            </Link>
          </>
        )}
        {status === "error" && (
          <>
            <h2 className="text-2xl font-bold mb-4 text-red-500">認証失敗</h2>
            <p className="text-text-sub mb-6">{message}</p>
            <Link
              to="/login"
              className="inline-block w-full bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded-md transition-colors"
            >
              ログインページへ移動
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default EmailVerify;
