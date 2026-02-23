import { useState } from "react";
import api from "@/utils/axiosInterceptor";

export default function Helper() {
  // state
  const [inquiryType, setInquiryType] = useState("GENERAL");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // 공백 체크 (하나라도 비어 있으면 true)
  const hasEmptyField = () => {
    return !email.trim() || !title.trim() || !content.trim();
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // submit
  const handleSubmit = async () => {
    // ⭐ 공백 있으면 접수 차단
    if (hasEmptyField()) {
      alert("入力されていない項目があります");
      return;
    }

    if (!isValidEmail(email)) {
      alert("メールアドレスの形式が正しくありません");
      return;
    }

    try {
      await api.post("/inquiries", {
              email,
              title,
              content,
              inquiryType,
            });

/*       if (!res.ok) {
        throw new Error("受付に失敗しました");
      } */

      alert("お問い合わせが受け付けられました");

      // 입력값 초기화
      setEmail("");
      setTitle("");
      setContent("");
      setInquiryType("GENERAL");
    } catch (e) {
      alert("お問い合わせの受付中にエラーが発生しました");
    }
  };

  return (
    <div className="relative w-full">
      {/* 배경 그라데이션 */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-100
        bg-gradient-to-b
        from-[#8b5cf6]/30 via-[#8b5cf6]/15 to-transparent
        z-0"
      />

      {/* 콘텐츠 */}
      <div className="relative z-10 max-w-5xl mx-auto py-10 space-y-6">
        {/* 타이틀 */}
        <div className="bg-white rounded-lg p-8">
          <h1 className="text-2xl font-bold mb-2">お問い合わせ</h1>
          <p className="text-sm text-gray-700">
            お問い合わせをお寄せください。
          </p>
        </div>

        {/* 폼 */}
        <div className="border-t border-b">
          {/* 문의 타입 */}
          <div className="flex border-b">
            <div className="w-40 bg-white p-4 text-sm">タイプ</div>
            <div className="flex items-center gap-6 p-4 text-sm">
              {["GENERAL", "ACCOUNT", "BUG", "OTHER"].map((type) => (
                <label key={type} className="flex items-center gap-1">
                  <input
                    type="radio"
                    name="type"
                    value={type}
                    checked={inquiryType === type}
                    onChange={(e) => setInquiryType(e.target.value)}
                  />
                  {type.toLowerCase()}
                </label>
              ))}
            </div>
          </div>

          {/* 이메일 */}
          <div className="flex border-b">
            <div className="w-40 bg-white p-4 text-sm">メール</div>
            <div className="flex-1 p-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full border border-gray-300 px-3 py-2 placeholder-gray-400 
                text-gray-800w-full border border-gray-300 px-3 py-2"
              />
            </div>
          </div>

          {/* 제목 */}
          <div className="flex border-b">
            <div className="w-40 bg-white p-4 text-sm">題目</div>
            <div className="flex-1 p-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 placeholder-gray-400 
                text-gray-800w-full border border-gray-300 px-3 py-2"
              />
            </div>
          </div>

          {/* 내용 */}
          <div className="flex">
            <div className="w-40 bg-white p-4 text-sm">内容</div>
            <div className="flex-1 p-4">
              <textarea
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2"
              />
            </div>
          </div>
        </div>

        {/* 버튼 */}
        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            className="border border-black rounded-full px-4 py-1"
          >
            受付
          </button>
        </div>
      </div>
    </div>
  );
}
