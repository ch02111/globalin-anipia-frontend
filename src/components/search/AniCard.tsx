import { FaStar, FaRegBookmark, FaRegCommentDots } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import type { Animation } from "@/types/animation";

interface Props {
  animation: Animation;
}

// ✅ .env에서 이미지 서버 주소 가져오기 (없으면 빈 문자열)
const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL || "";

const AniCard = ({ animation }: Props) => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/animation/${animation.animationId}`, {
      state: { animationData: animation },
    });
  };
  console.log(animation);

  // ✅ 이미지 경로 조합 로직
  // 1. imagePath가 없으면 null
  // 2. http로 시작하면 그대로 사용
  // 3. 아니면 베이스 URL + 경로 조합
  const fullImageUrl = animation.imagePath
    ? animation.imagePath.startsWith("http")
      ? animation.imagePath
      : `${IMAGE_BASE_URL}${animation.imagePath}`
    : null;

  return (
    <div
      onClick={handleClick}
      className="group cursor-pointer flex flex-col bg-white border border-input-border rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
    >
      {/* 상단: 이미지 영역 */}
      <div className="relative aspect-[3/4] overflow-hidden">
        {/* ✅ fullImageUrl이 있으면 이미지를 그림 */}
        {fullImageUrl ? (
          <img
            src={`${fullImageUrl}?w=500`} // 이미지 최적화 파라미터가 있다면 유지
            alt={animation.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
              // 이미지가 깨졌을 때 처리 (선택사항: 회색박스나 기본이미지로 변경)
              e.currentTarget.style.display = "none"; // 일단 숨김
              e.currentTarget.parentElement?.classList.add("bg-gray-200"); // 부모를 회색으로
            }}
          />
        ) : (
          // 이미지가 아예 없으면 회색 박스
          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400 text-xs">
            No Image
          </div>
        )}

        {/* 평점 뱃지 */}
        <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 text-white text-xs font-bold z-10">
          <FaStar color="#FFD230" size={12} />
          {animation.averageRating?.toFixed(1) || "0.0"}
        </div>
      </div>

      {/* 하단: 정보 영역 */}
      <div className="p-5 flex flex-col gap-2">
        <div className="text-[10px] text-primary font-bold uppercase tracking-wider">
          {animation.companyName || "Unknown Studio"}
        </div>
        <h3
          className="font-bold text-lg text-text-main truncate"
          title={animation.title}
        >
          {animation.title}
        </h3>

        {/* 태그 */}
        <div className="flex flex-wrap gap-1 mt-1">
          {animation.tags?.slice(0, 3).map((tag, i) => (
            <span
              key={i}
              className="bg-input-bg text-text-sub text-[10px] px-2 py-0.5 rounded-full border border-input-border"
            >
              #{tag.tagName}
            </span>
          ))}
        </div>

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-input-border text-text-muted text-xs">
          <div className="flex gap-3">
            <span className="flex items-center gap-1">
              <FaRegBookmark /> {animation.bookmarkCount}
            </span>
            <span className="flex items-center gap-1">
              <FaRegCommentDots /> {animation.reviewCount}
            </span>
          </div>
          <div className="font-medium text-[11px]">
            {/* 배열이면 join, 아니면 그대로 출력 */}
            {Array.isArray(animation.quarters)
              ? animation.quarters.join(", ")
              : animation.quarters}
          </div>
        </div>
      </div>
    </div>
  );
};
export default AniCard;
