import BookmarkAnimationList from "@/components/mypage/BookmarkAnimationList";
import InfoEdit from "@/components/mypage/InfoEdit";
import LikeReviewList from "@/components/mypage/LikeReviewList";
import MyPageSidebar from "@/components/mypage/MyPageSidebar";
import ReviewManage from "@/components/mypage/ReviewManage";
import { useEffect, useState } from "react";
const MyPage = () => {
  const [sidebarState, setSidebarState] = useState<string | null>("review");

  const getPageHeader = () => {
    switch (sidebarState) {
      case "review":
        return {
          title: "MY レビュー 管理",
          icon: "🖊️",
          desc: "作成したレビューを管理します",
        };
      case "like":
        return {
          title: "いいねしたレビュー",
          icon: "❤️",
          desc: "あなたが「いいね」した作品一覧",
        };
      case "bookmark":
        return {
          title: "お気に入りのアニメ",
          icon: "⭐",
          desc: "ブックマークした作品一覧",
        };
      case "editInfo":
        return {
          title: "情報修正",
          icon: "⚙️",
          desc: "アカウント情報を変更します",
        };
      default:
        return { title: "マイページ", icon: "👤", desc: "" };
    }
  };

  const headerInfo = getPageHeader();

  useEffect(() => {
    console.log(`페이지 전환: ${sidebarState}`);
  }, [sidebarState]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-(--color-text-main) pb-20">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold pt-12 pb-8 text-(--color-text-main)">
          マイページ
        </h1>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="shrink-0">
            <MyPageSidebar
              setSidebarState={setSidebarState}
              currentTab={sidebarState}
            />
          </div>

          <div className="flex-1 w-full flex flex-col gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-input-border flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2 text-(--color-text-main)">
                  <span>{headerInfo.icon}</span>
                  <span>{headerInfo.title}</span>
                </h2>
                <p className="text-sm text-text-sub mt-1 ml-1">
                  {headerInfo.desc}
                </p>
              </div>

              {/* {showSearch && (
                                <div className="relative group w-full md:w-80">
                                    <input 
                                        type="text" 
                                        placeholder="キーワードで検索..." 
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-(--color-input-bg) border border-input-border text-(--color-input-text) placeholder-(--color-input-placeholder) focus:outline-none focus:ring-2 focus:ring-input-ring focus:border-(--color-input-border-focus) transition-all"
                                    />
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-text-muted) group-focus-within:text-(--color-primary) transition-colors">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                                    </div>
                                    <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-(--color-primary) hover:bg-(--color-primary-hover) text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors">
                                        検索
                                    </button>
                                </div>
                            )} */}
            </div>

            <div className="animate-fade-in-up">
              {sidebarState === "review" && <ReviewManage />}
              {sidebarState === "like" && <LikeReviewList />}
              {sidebarState === "bookmark" && <BookmarkAnimationList />}
              {sidebarState === "editInfo" && <InfoEdit />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyPage;
