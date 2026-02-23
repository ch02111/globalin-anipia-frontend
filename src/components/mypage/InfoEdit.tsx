import { useUser } from "@/hooks/useUser";
import { resolveUrl } from "@/shared/lib/cdn";
import api from "@/utils/axiosInterceptor";
import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import {
  FaCamera,
  FaEnvelope,
  FaExclamationTriangle,
  FaLock,
  FaUser,
} from "react-icons/fa";
import { useNavigate } from "react-router";

interface UserInfo {
  userId: number;
  email: string;
  nickname: string;
  profileImagePath: string; // 서버에서 오는 원본 경로
  role: string;
  emailVerified: boolean;
}

interface MyPageResponse {
  userInfo: UserInfo;
  totalReviewCount: number;
  totalLikeCount: number;
}

const InfoEdit = () => {
  const nav = useNavigate();
  const { user } = useUser();

  // UI State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Data State
  // 1. 서버에 저장된 원본 경로 (변경 없을 시 다시 보낼 값)
  const [currentProfilePath, setCurrentProfilePath] = useState<string>("");

  // 2. 화면에 보여줄 프리뷰 URL (CDN 처리됨 or Blob URL)
  const [profileImgPreview, setProfileImgPreview] = useState<string>(
    "/static/defaults/user-profiles/default.png",
  );

  // Form State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [nickname, setNickname] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");

  // Refs
  const newPasswordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  // 초기 데이터 로딩
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user?.sub) return;
      try {
        const res = await api.get<MyPageResponse>("/users/me");
        const { userInfo } = res.data;

        setNickname(userInfo.nickname);
        setEmail(userInfo.email);

        // ✅ 핵심: 서버에서 받은 원본 경로를 따로 저장해둠
        if (userInfo.profileImagePath) {
          setCurrentProfilePath(userInfo.profileImagePath);
          // 프리뷰는 CDN 주소로 변환해서 보여줌
          setProfileImgPreview(
            resolveUrl(userInfo.profileImagePath) + "?w=400",
          );
        }
      } catch (e) {
        console.error("정보로딩 실패", e);
      }
    };
    void fetchUserData();
  }, [user]);

  // 메모리 누수 방지 (Blob URL 해제)
  useEffect(() => {
    return () => {
      if (profileImgPreview.startsWith("blob:")) {
        URL.revokeObjectURL(profileImgPreview);
      }
    };
  }, [profileImgPreview]);

  // 이미지 선택 핸들러
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file); // 업로드할 파일 저장
    setProfileImgPreview(objectUrl); // 미리보기 업데이트
  };

  // 수정 요청 핸들러
  const handleUpdate = async () => {
    if (!user?.sub) {
      alert("ユーザーの情報が見つかりません。");
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      alert("パスワード確認を再入力してください。");
      return;
    }

    setIsLoading(true);

    try {
      // ✅ 핵심 로직: 기본값은 기존 서버 경로(currentProfilePath)
      let finalImagePath = currentProfilePath;

      // 1. 사용자가 새 파일을 선택했다면 S3 업로드 진행
      if (selectedFile) {
        const { uploadUrl, filePath } = await api
          .post<{ uploadUrl: string; filePath: string }>("/files/upload-url", {
            fileName: selectedFile.name,
            fileCategory: "USER_PROFILE",
            ownerId: user.sub,
          })
          .then(({ data }) => data);

        // Presigned URL로 파일 전송 (Content-Type 필수)
        await axios.put(uploadUrl, selectedFile, {
          headers: { "Content-Type": selectedFile.type },
        });

        // 업로드 성공 시, 최종 경로를 새 파일 경로로 교체
        finalImagePath = filePath;
      }

      // 2. DTO 구성 (profileImagePath는 null일 수 없음)
      const updateDto: {
        email: string;
        nickname: string;
        profileImagePath: string; // 필수 필드로 가정
        password?: string;
      } = {
        email,
        nickname: nickname,
        profileImagePath: finalImagePath, // 변경됐으면 새 경로, 아니면 기존 경로
      };

      if (newPassword) {
        updateDto.password = newPassword;
      }

      await api.put(`/users/${user.sub}`, updateDto);

      // 성공 후 현재 경로 상태 업데이트 (재수정 시를 대비)
      setCurrentProfilePath(finalImagePath);
      setSelectedFile(null); // 파일 선택 초기화

      alert("情報を修正しました。");
    } catch (e) {
      console.error("정보 수정 실패: ", e);
      alert("情報の修正に失敗しました。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user?.sub) return;
    try {
      await api.delete(`/users/${user.sub}`);
      localStorage.removeItem("anipiaToken");
      alert("退会しました。");
      setIsDeleteModalOpen(false);
      await nav("/");
      window.location.reload();
    } catch (error) {
      console.error("탈퇴 실패", error);
      alert("退会処理中にエラーが発生しました。");
    }
  };

  const handleSendVerificationEmail = async () => {
    try {
      await api.post("/auth/send-verification-email");
      alert("認証メールを送信しました。");
    } catch {
      alert("メールの送信に失敗しました。");
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto pb-20">
      <div className="bg-white rounded-2xl shadow-sm border border-input-border p-8">
        <div className="flex flex-col items-center mb-10">
          {/* 이미지 업로드 UI */}
          <div className="relative group w-32 h-32">
            <div className="w-full h-full rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-100">
              <img
                src={profileImgPreview}
                alt="Profile Preview"
                className="w-full h-full object-cover"
              />
            </div>

            <label className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer">
              <FaCamera className="text-white text-3xl opacity-80" />
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
                onClick={(e) => (e.currentTarget.value = "")} // 같은 파일 재선택 허용
              />
            </label>

            <div className="absolute bottom-1 right-1 bg-primary p-2 rounded-full border-2 border-white shadow-md pointer-events-none">
              <FaCamera className="text-white size-4" />
            </div>
          </div>
          <p className="mt-4 text-sm text-text-sub">
            プロフィール画像を変更するにはクリック
          </p>
        </div>

        {/* 폼 입력 UI */}
        <div className="space-y-8 max-w-2xl mx-auto">
          {/* 기본 정보 */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-text-main border-b pb-2">
              基本情報
            </h3>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-text-sub">
                ニックネーム
              </label>
              <div className="relative">
                <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                  }}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-input-bg border border-input-border focus:outline-none focus:border-input-border-focus focus:ring-1 focus:ring-input-ring transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-text-sub">
                メールアドレス
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="email"
                  value={email}
                  readOnly
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-100 border border-input-border focus:outline-none transition-colors"
                />
              </div>
              {!user?.email_verified && (
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-danger flex items-center gap-1.5">
                    <FaExclamationTriangle />
                    メール認証が完了していません。
                  </p>
                  <button
                    onClick={() => void handleSendVerificationEmail()}
                    className="text-sm font-bold text-primary hover:underline"
                  >
                    認証メールを送信する
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 비밀번호 변경 */}
          <div className="space-y-4 pt-4">
            <h3 className="text-lg font-bold text-text-main border-b pb-2">
              パスワード変更
            </h3>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-text-sub">
                新しいパスワード
              </label>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  ref={newPasswordRef}
                  type="password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                  }}
                  placeholder="変更する場合のみ入力"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-input-bg border border-input-border focus:outline-none focus:border-input-border-focus focus:ring-1 focus:ring-input-ring transition-colors"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-text-sub">
                パスワード確認
              </label>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  ref={confirmPasswordRef}
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                  }}
                  placeholder="もう一度入力してください"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-input-bg border border-input-border focus:outline-none focus:border-input-border-focus focus:ring-1 focus:ring-input-ring transition-colors"
                />
              </div>
            </div>
          </div>

          {/* 저장 버튼 */}
          <div className="pt-6">
            <button
              className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-xl shadow-color-shadow transition-all active:scale-[0.98]"
              onClick={() => void handleUpdate()}
              disabled={isLoading}
            >
              {isLoading ? "保存中..." : "変更内容を保存する"}
            </button>
          </div>
        </div>
      </div>

      {/* 계정 삭제 영역 */}
      <div className="mt-10 pt-10 border-t border-gray-200">
        <div className="flex justify-between items-center max-w-2xl mx-auto px-4">
          <div>
            <h4 className="text-sm font-bold text-danger">アカウント削除</h4>
            <p className="text-xs text-text-sub mt-1">
              一度削除すると復元できません。
            </p>
          </div>
          <button
            onClick={() => {
              setIsDeleteModalOpen(true);
            }}
            className="text-sm text-text-sub underline hover:text-danger transition-colors"
          >
            退会する
          </button>
        </div>
      </div>

      {/* 삭제 모달 (기존과 동일) */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl transform transition-all scale-100">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-danger">
                <FaExclamationTriangle className="size-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                本当に退会しますか？
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                退会すると、これまでのレビュー履歴や
                <br />
                いいねしたリストなど、全てのデータが削除されます。
                <br />
                <span className="font-bold text-red-500">
                  この操作は取り消せません。
                </span>
              </p>
              <div className="flex gap-3 w-full mt-4">
                <button
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                  }}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  キャンセル
                </button>
                <button
                  onClick={() => void handleDeleteAccount()}
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-danger hover:bg-red-600 transition-colors shadow-md"
                >
                  退会する
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfoEdit;
