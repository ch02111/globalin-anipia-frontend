import { useUser } from "@/hooks/useUser";
import api from "@/utils/axiosInterceptor";
import { useState } from "react";
import { AiFillEye, AiFillEyeInvisible } from 'react-icons/ai';
import { useNavigate } from "react-router-dom";
import type { KeyboardEvent } from 'react';
import axios from "axios";
import type { ApiErrorResponse } from "@/types/error/error";

interface UserInput {
    email: string;
    password: string;
}
const Login = () => {
    const [userInput, setUserInput] = useState<UserInput>({ email: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const nav = useNavigate();
    const user = useUser();
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUserInput(p => ({ ...p, [e.target.name]: e.target.value }));
    }
    const handleLogin = async () => {
        //test123@test.com
        //test123@
        try {
            const res = await api.post<{accessToken: string}>('/auth/login', { email: userInput.email, password: userInput.password });
            localStorage.setItem("anipiaToken", res.data.accessToken);
            user.setToken(res.data.accessToken);
            await nav('/');
        } catch (err) {
            if (axios.isAxiosError<ApiErrorResponse>(err)) {
            if (err.response?.status === 400) {
                // 백엔드에서 보낸 Map<String, String>이 여기 담깁니다.
                const errorData = err.response.data
                if (errorData.errors.length !== 0) {
                    const newFieldErrors: Record<string, string> = {};
                    errorData.errors.forEach((e) => {
                        // CustomFieldError의 필드명(field, reason 등)에 맞춰 매핑
                        newFieldErrors[e.field] = e.reason;
                    });
                    setFieldErrors(newFieldErrors);
                    console.log(newFieldErrors);
                }
                else if (errorData.message) {
                    console.log(errorData.message);
                    alert(errorData.message);
                }
                else {
                    alert("サーバと繋がりません。")
                }
            }    
            }
            
        }
    }
    const handleKeyEvent = async (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.code === 'Enter') {await handleLogin();}
    }
    return (
        <div className="flex-1 flex justify-center items-center p-6 m-30">
            <section className="w-full max-w-md bg-white border border-layout-border rounded-2xl shadow-xl p-10">
                <h1 className="text-3xl font-bold text-text-main mb-8">ログイン</h1>

                <div className="flex flex-col gap-6 text-left">
                    <div className="flex flex-col gap-2">
                        <label className="text-text-sub text-sm font-semibold ml-1">ID</label>
                        <input name="email" value={userInput.email} onKeyDown={handleKeyEvent} onChange={handleChange}
                            className={`bg-input-bg border px-4 py-3 rounded-xl outline-none transition-all text-text-main placeholder:text-text-muted
                ${fieldErrors.email
                                    ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
                                    : 'border-input-border focus:border-primary focus:ring-2 focus:ring-primary-light'
                                }`}
                            placeholder="EMAIL" />
                        {fieldErrors.email && (
                            <span className="text-danger text-sm font-semibold ml-1">{fieldErrors.email}</span>
                        )}
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-text-sub text-sm font-semibold ml-1">PASSWORD</label>
                        <div className="relative flex items-center">
                            <input name="password" value={userInput.password} onKeyDown={handleKeyEvent} onChange={handleChange}
                                className={`w-full bg-input-bg border px-4 py-3 pr-12 rounded-xl outline-none transition-all text-text-main placeholder:text-text-muted
                    ${fieldErrors.password
                                        ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
                                        : 'border-input-border focus:border-primary focus:ring-2 focus:ring-primary-light'
                                    }`}
                                placeholder="PASSWORD" type={showPw ? 'text' : 'password'} />
                            <div onClick={() => setShowPw(!showPw)} className="absolute right-4 cursor-pointer text-text-muted hover:text-primary transition-colors text-xl">
                                {showPw ? <AiFillEyeInvisible /> : <AiFillEye />}
                            </div>
                        </div>
                        {fieldErrors.password && (
                            <span className="text-danger text-sm font-semibold ml-1">{fieldErrors.password}</span>
                        )}
                        <button onClick={() => nav('/find-pw')} className="self-end select-none">Forgot Password?</button>
                    </div>
                </div>
                <div className="flex flex-col items-center gap-5">
                    <button onClick={handleLogin} className="w-full mt-10 py-4 bg-primary hover:bg-primary-hover text-text-invert font-bold rounded-xl transition-all shadow-md active:scale-95 select-none">Login</button>
                    <p className="select-none">大切な個人情報を安全に保護します。</p>
                </div>
            </section>
        </div>
    )
}

export default Login;