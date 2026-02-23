import type { ApiErrorResponse } from "@/types/error/error";
import api from "@/utils/axiosInterceptor";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const ConfirmResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(null);
  const [isValidToken, setIsValidToken] = useState<boolean | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const verifyToken = async () => {
      const urlToken = searchParams.get("token");
      if (!urlToken) {
        setIsValidToken(false);
        return;
      }
      setToken(urlToken);
      try {
        await api.get(`/auth/password-reset/verify?token=${urlToken}`);
        setIsValidToken(true);
      } catch {
        setIsValidToken(false);
      }
    };

    void verifyToken();
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!newPassword) {
      setError("新しいパスワードを入力してください。");
      passwordInputRef.current?.focus();
      return;
    }

    try {
      await api.patch("/auth/password-reset/confirm", {
        token,
        newPassword,
      });
      setSuccessMessage(
        "パスワードが正常に変更されました。新しいパスワードでログインしてください。",
      );
    } catch (err) {
      if (axios.isAxiosError<ApiErrorResponse>(err)) {
        const errorMessage =
          err.response?.data.errors.map((e) => e.reason).join("\n") ??
          "パスワードが有効ではありません。";
        setError(errorMessage);
        if (passwordInputRef.current) {
          passwordInputRef.current.focus();
        }
      } else {
        console.error(err);
        setError(
          "パスワードのリセットに失敗しました。もう一度お試しください。",
        );
      }
    }
  };

  if (isValidToken === null) {
    return (
      <div className="flex-1 flex justify-center items-center">
        <p>トークンを検証しています...</p>
      </div>
    );
  }

  if (!isValidToken) {
    return (
      <div className="flex-1 flex justify-center items-center">
        <p>
          不正なアクセスです。パスワードのリセットをもう一度お試しください。
        </p>
      </div>
    );
  }

  if (successMessage) {
    return (
      <div className="flex-1 flex justify-center items-center p-6 m-30">
        <section className="w-full max-w-md bg-white border border-layout-border rounded-2xl shadow-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-text-main mb-4">成功</h1>
          <p className="text-text-main mb-8">{successMessage}</p>
          <button
            onClick={() => void navigate("/login")}
            className="w-full py-3 bg-primary hover:bg-primary-hover text-text-invert font-bold rounded-xl transition-all shadow-md active:scale-95"
          >
            ログインページに移動
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="flex-1 flex justify-center items-center p-6 m-30">
      <section className="w-full max-w-md bg-white border border-layout-border rounded-2xl shadow-xl p-10">
        <h1 className="text-3xl font-bold text-text-main mb-8">
          新しいパスワードの設定
        </h1>
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-col gap-2">
            <label className="text-text-sub text-sm font-semibold ml-1">
              新しいパスワード
            </label>
            <input
              ref={passwordInputRef}
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
              }}
              className={`bg-input-bg border ${error ? "border-red-500 ring-2 ring-red-200" : "border-input-border focus:border-primary focus:ring-2 focus:ring-primary-light"} px-4 py-3 rounded-xl outline-none transition-all text-text-main placeholder:text-text-muted`}
              placeholder="新しいパスワードを入力"
            />
            {error?.split("\n").map((msg, index) => (
              <p key={index} className="text-red-500 text-sm mt-1">
                {msg}
              </p>
            ))}
          </div>
          <button
            type="submit"
            className="w-full mt-6 py-4 bg-primary hover:bg-primary-hover text-text-invert font-bold rounded-xl transition-all shadow-md active:scale-95 select-none"
          >
            パスワードを変更
          </button>
        </form>
      </section>
    </div>
  );
};

export default ConfirmResetPassword;
