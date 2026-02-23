import { resolveUrl } from "@/shared/lib/cdn";
import api from "@/utils/axiosInterceptor";
import { useEffect, useState } from "react";

interface UserInfo {
  userId: number;
  email: string;
  nickname: string;
  profileImagePath: string;
  role: string;
}

interface MyPageResponse {
  userInfo: UserInfo;
  totalReviewCount: number;
  totalLikeCount: number;
}

const MENU_ITEMS = [
  { id: "review", label: "MY レビュー 管理", icon: "🖊️" },
  { id: "like", label: "いいねしたレビュー", icon: "❤️" },
  { id: "bookmark", label: "お気に入りのアニメ", icon: "⭐" },
  { id: "editInfo", label: "情報修正", icon: "⚙️" },
];

interface SidebarProps {
  setSidebarState: (v: string) => void;
  currentTab: string | null;
}

const MyPageSidebar = ({ setSidebarState, currentTab }: SidebarProps) => {
  const [data, setData] = useState<MyPageResponse | null>(null);

  useEffect(() => {
    // 토큰 체크
    const token = localStorage.getItem("anipiaToken");
    const fetchSidebarData = async () => {
      try {
        // 아까 만든 그 API 주소 그대로 사용!
        const response = await api.get<MyPageResponse>("/users/me");
        setData(response.data);
      } catch (error) {
        console.error("사이드바 정보 로딩 실패:", error);
        // 에러 나면 조용히 로그아웃 처리하거나 무시
      }
    };
    if (token) {
      void fetchSidebarData();
    }
  }, []);

  if (!data) return null;

  const { userInfo, totalReviewCount, totalLikeCount } = data;

  return (
    <aside className="w-72 flex flex-col gap-6">
      <div className="bg-white rounded-3xl shadow-sm border border-input-border p-6 flex flex-col items-center text-center relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-20 bg-card-bg z-0"></div>

        <div className="relative z-10 mt-4 mb-3">
          <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden bg-gray-200">
            <img
              src={resolveUrl(userInfo.profileImagePath) + "?w=400"}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="relative z-10 w-full">
          <h3 className="text-xl font-bold text-text-main mb-1">
            {userInfo.nickname}
          </h3>
          <p className="text-sm text-text-sub mb-5">{userInfo.email}</p>

          <div className="flex justify-center gap-2 w-full pt-4 border-t border-input-border">
            <div className="flex-1">
              <div className="text-lg font-bold text-primary">
                {totalReviewCount}
              </div>
              <div className="text-xs text-text-muted">Reviews</div>
            </div>
            <div className="w-px bg-input-border"></div>
            <div className="flex-1">
              <div className="text-lg font-bold text-primary">
                {totalLikeCount}
              </div>
              <div className="text-xs text-text-muted">Likes</div>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex flex-col gap-2">
        {MENU_ITEMS.map((item) => {
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                setSidebarState(item.id);
              }}
              className={`
                flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group text-left
                ${
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-shadow translate-x-2"
                    : "bg-white text-text-main hover:bg-primary-light hover:text-primary hover:translate-x-1"
                }
              `}
            >
              <span
                className={`text-xl ${isActive ? "text-white" : "text-text-sub group-hover:text-primary"}`}
              >
                {item.icon}
              </span>

              <span className="font-medium">{item.label}</span>

              {isActive && (
                <span className="ml-auto text-sm opacity-80">▶</span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default MyPageSidebar;
