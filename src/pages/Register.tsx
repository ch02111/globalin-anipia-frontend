import api from "@/utils/axiosInterceptor";
import axios from "axios";
import { useState } from "react";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { useNavigate } from "react-router";

interface UserInput {
  email: string;
  password: string;
  nickname: string;
}

const Register = () => {
  const [showPw, setShowPw] = useState(false);
  const [userInput, setUserInput] = useState<UserInput>({ email: '', password: '', nickname: '' });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const nav = useNavigate();

  // 1. 입력 시 에러 메시지 실시간 제거 로직 포함
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserInput(prev => ({ ...prev, [name]: value }));

    // 사용자가 다시 입력하기 시작하면 해당 필드의 에러는 지워줌
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // 2. 회원가입 제출 로직
  const handleRegister = async () => {
    try {
      setFieldErrors({}); // 에러 초기화
        await api.post("/users", userInput);
        alert("会員登録が完了しました。ログインしてください。");
      nav('/login');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const errorData = err.response.data as { message: string, errors: any[] };
        
        // 백엔드 CustomFieldError 리스트를 { 필드명: 메시지 } 객체로 변환
        if (errorData.errors) {
          const newFieldErrors: Record<string, string> = {};
          errorData.errors.forEach((e: any) => {
            // e.field: "nickname", e.reason: "닉네임은 2~20자여야 합니다."
            newFieldErrors[e.field] = e.reason;
          });
          setFieldErrors(newFieldErrors);
        } else {
          // 필드 에러 외의 일반 에러 처리
          alert(errorData.message || "등록 중 오류가 발생했습니다.");
        }
      }
    }
  };

  return (
    <div className="flex-1 flex justify-center items-center p-6 m-30">
      <section className="w-full max-w-md bg-white border border-layout-border rounded-2xl shadow-xl p-10">
        <h1 className="text-3xl font-bold text-text-main mb-8">会員登録</h1>
        
        <div className="flex flex-col gap-6 text-left">
          {/* ID (EMAIL) 필드 */}
          <div className="flex flex-col gap-2">
            <label className="text-text-sub text-sm font-semibold ml-1">ID</label>
            <input
              name="email"
              value={userInput.email}
              onChange={handleChange}
              className={`bg-input-bg border px-4 py-3 rounded-xl outline-none transition-all text-text-main placeholder:text-text-muted
                ${fieldErrors.email
                  ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
                  : 'border-input-border focus:border-primary focus:ring-2 focus:ring-primary-light'
                }`}
              placeholder="EMAIL"
            />
            {fieldErrors.email && (
              <span className="text-danger text-sm font-semibold ml-1">{fieldErrors.email}</span>
            )}
          </div>

          {/* PASSWORD 필드 */}
          <div className="flex flex-col gap-2">
            <label className="text-text-sub text-sm font-semibold ml-1">PASSWORD</label>
            <div className="relative flex items-center">
              <input
                name="password"
                value={userInput.password}
                onChange={handleChange}
                className={`w-full bg-input-bg border px-4 py-3 pr-12 rounded-xl outline-none transition-all text-text-main placeholder:text-text-muted
                  ${fieldErrors.password
                    ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
                    : 'border-input-border focus:border-primary focus:ring-2 focus:ring-primary-light'
                  }`}
                placeholder="PASSWORD"
                type={showPw ? 'text' : 'password'}
              />
              <div onClick={() => setShowPw(!showPw)} className="absolute right-4 cursor-pointer text-text-muted hover:text-primary transition-colors text-xl">
                {showPw ? <AiFillEyeInvisible /> : <AiFillEye />}
              </div>
            </div>
            {fieldErrors.password && (
              <span className="text-danger text-sm font-semibold ml-1">{fieldErrors.password}</span>
            )}
          </div>

          {/* NICKNAME 필드 */}
          <div className="flex flex-col gap-2">
            <label className="text-text-sub text-sm font-semibold ml-1">NICKNAME</label>
            <input
              name="nickname"
              value={userInput.nickname}
              onChange={handleChange}
              className={`bg-input-bg border px-4 py-3 rounded-xl outline-none transition-all text-text-main placeholder:text-text-muted
                ${fieldErrors.nickname
                  ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
                  : 'border-input-border focus:border-primary focus:ring-2 focus:ring-primary-light'
                }`}
              placeholder="NICKNAME"
            />
            {fieldErrors.nickname && (
              <span className="text-danger text-sm font-semibold ml-1">{fieldErrors.nickname}</span>
            )}
          </div>
        </div>

        <button 
          onClick={handleRegister}
          className="w-full mt-10 py-4 bg-primary hover:bg-primary-hover text-text-invert font-bold rounded-xl transition-all shadow-md active:scale-95"
        >
          完了
        </button>
      </section>
    </div>
  );
};

export default Register;