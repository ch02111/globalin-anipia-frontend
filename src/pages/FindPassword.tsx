import api from "@/utils/axiosInterceptor";
import { useState } from "react";
import { useNavigate } from "react-router";

const FindPassword = () => {
  const [userInput, setUserInput] = useState("");
  const [isSend, setIsSend] = useState(false);
  const nav = useNavigate();
  const handleSendEmail = async () => {
    const regEmail =
      /^[0-9a-zA-Z]([-_.]?[0-9a-zA-Z])*@[0-9a-zA-Z]([-_.]?[0-9a-zA-Z])*\.[a-zA-Z]{2,3}$/i;
    if (userInput.trim() === "") {
      alert("[Log]: メールアドレスの形式が正しくありません。");
      return;
    }
    if (!regEmail.test(userInput)) {
      alert("[Log]: メールアドレスの形式が正しくありません。");
      return;
    }
    try {
      await api.post("/auth/password-reset/request", {
        email: userInput,
      });
    } catch (error) {
      console.error(error);
      alert("[Log]: メール送信に失敗しました。");
      return;
    }
    setIsSend(true);
    alert("[Log]: メールを送信しました。");
  };

  return (
    <div className="flex-1 flex justify-center items-center p-6 my-20">
      <section className="w-full max-w-150 bg-white border border-layout-border rounded-2xl shadow-xl p-10 flex flex-col ">
        <h1 className="text-3xl font-bold text-text-main mb-8">
          パスワード再発行
        </h1>
        <div className="flex flex-col items-center">
          <img
            alt="Error"
            className="w-50 select-none"
            src="account/email.png"
          />
          {!isSend && (
            <p>
              登録したメールアドレスを入力して、送信ボタンを押してください。
            </p>
          )}
        </div>
        {!isSend ? (
          <>
            <div className="flex flex-col gap-6 text-left">
              <div className="flex flex-col gap-2">
                <label className="text-text-main font-semibold ml-1 text-2xl mt-10">
                  登録したメールアドレス
                </label>
                <input
                  name="email"
                  value={userInput}
                  onChange={(e) => {
                    setUserInput(e.target.value);
                  }}
                  className="bg-input-bg border border-input-border px-4 py-3 rounded-xl outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary-light text-text-main placeholder:text-text-muted"
                  placeholder="EMAIL"
                />
              </div>
            </div>
            <div className="flex flex-col items-center gap-5">
              <button
                onClick={() => void handleSendEmail()}
                className="w-full mt-10 py-4 bg-primary hover:bg-primary-hover text-text-invert font-bold rounded-xl transition-all shadow-md active:scale-95 select-none"
              >
                送信
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center">
            <div>仮パスワードが送信されました。</div>
            <div>マイページでパスワードを変更してください</div>
            <button
              onClick={() => void nav("/login")}
              className="w-full mt-10 py-4 bg-primary hover:bg-primary-hover text-text-invert font-bold rounded-xl transition-all shadow-md active:scale-95 select-none"
            >
              ログインに戻る
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
export default FindPassword;
