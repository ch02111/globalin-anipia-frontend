import ReviewCard from "@/components/animation/ReviewCard";
import StarRating from "@/components/animation/StarRating";
import { useUser } from "@/hooks/useUser";
import api from "@/utils/axiosInterceptor";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import {
  FaExclamationTriangle,
  FaFlag,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const VITE_IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL || "";

// 신고 사유 Enum (백엔드 ReportReason과 일치)
const REPORT_REASONS = [
  { key: "PROFANITY", label: "不適切な言葉（罵倒・中傷）" },
  { key: "SPOILER", label: "ネタバレを含む" },
  { key: "ADVERTISEMENT", label: "広告・宣伝文" },
  { key: "IRRELEVANT", label: "主題と無関係な内容" },
];

const AnimationDetailPage = () => {
  const { id } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const [animation, setAnimation] = useState(
    location.state?.animationData || null,
  );
  const [loading, setLoading] = useState(!animation);

  const { user } = useUser();

  // 리뷰 데이터 상태
  const [reviews, setReviews] = useState<any[]>([]);

  // 북마크 여부 확인
  const [isBookmarked, setIsBookmarked] = useState<boolean>();

  // 리뷰 작성 상태
  const [reviewContent, setReviewContent] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewIsSpoiler, setReviewIsSpoiler] = useState(false);

  // 모달 상태
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [targetReviewId, setTargetReviewId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState<string>("");

  const [isCommentDeleteModalOpen, setIsCommentDeleteModalOpen] =
    useState(false);
  const [targetCommentId, setTargetCommentId] = useState<number | null>(null);

  const handleBookMark = async () => {
    if (!isBookmarked) {
      try {
        await api.post(`/animations/${id}/bookmarks`);
        setIsBookmarked(true);
        alert("お気に入りに追加しました！");
      } catch (e) {
        if (axios.isAxiosError(e)) {
          if (e.status === 401) {
            alert("ログイン後にご利用いただけます。");
          }
        }
      }
    } else {
      try {
        await api.post(`/animations/${id}/bookmarks`);
        setIsBookmarked(false);
        alert("お気に入りから解除しました！");
      } catch (e) {
        if (axios.isAxiosError(e)) {
          if (e.status === 401) {
            alert("ログイン後にご利用いただけます。");
          }
        }
      }
    }
    window.location.reload();
  };
  // --- [API] 리뷰 목록 가져오기 ---
  const fetchReviews = useCallback(async () => {
    try {
      const response = await api.get(`/reviews/animations/${id}`);
      console.log(response);

      // 백엔드 ReviewQueryController는 PagedModel(PageImpl)을 반환하므로 .content 접근
      setReviews(response.data.content || []);
    } catch (err) {
      console.error("리뷰 조회 실패:", err);
    }
  }, [id]);

  useEffect(() => {
    const fetchAsFallback = async () => {
      try {
        const response = await api.get(`/animations/${id}`);
        const found = response.data;
        console.log("가져온 애니 정보 : ", found);
        if (found) {
          console.log("북마크 상태 : ", found.bookmarked);
          setAnimation(found);
          setIsBookmarked(found.bookmarked);
        } else {
          alert("情報が見つかりません。");
          navigate(-1);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAsFallback();
    fetchReviews(); // 컴포넌트 로드시 리뷰 목록 호출
  }, [id, navigate, fetchReviews]);

  // --- [API] 리뷰 등록 ---
  const handleSubmitReview = async () => {
    if (!reviewContent.trim()) return alert("内容を入力してください。");
    if (!user?.email_verified) return alert("メール認証後に作成できます。");
    if (reviewContent.length < 10)
      return alert("レビューは最低10文字以上で作成してください。");
    else {
      try {
        // ReviewCreateReqDto 구조에 맞춤
        await api.post("/reviews", {
          animationId: Number(id),
          content: reviewContent,
          rating: reviewRating,
          isSpoiler: reviewIsSpoiler,
        });
        setReviewContent("");
        setReviewIsSpoiler(false);
        setReviewRating(5);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response) {
          const serverMessage = err.response.data.message;
          alert(serverMessage || "エラーが発生しました。");
        } else {
          alert("サーバと繋がりません。");
        }
      }
    }
    window.location.reload();
  };

  // --- [API] 리뷰 수정 ---
  const handleUpdateReview = async (updatedReview: any) => {
    try {
      // ReviewUpdateReqDto 구조에 맞춤
      await api.put(`/reviews/${updatedReview.reviewId}`, {
        content: updatedReview.content,
        rating: updatedReview.rating,
        isSpoiler: updatedReview.isSpoiler,
      });
    } catch (err) {
      alert("修正中にエラーが発生しました。");
    }
    window.location.reload();
  };

  // --- [API] 리뷰 삭제 ---
  const confirmDelete = async () => {
    if (!targetReviewId) return;
    try {
      await api.delete(`/reviews/${targetReviewId}`);
      setIsDeleteModalOpen(false);
      setTargetReviewId(null);
    } catch (err) {
      alert("削除中にエラーが発生しました。");
    }
    window.location.reload();
  };

  // --- [API] 신고 제출 ---
  const handleSubmitReport = async () => {
    if (!reportReason || !targetReviewId)
      return alert("通報理由を選択してください。");
    try {
      // ReviewReportReqDto 구조에 맞춤
      await api.post(`/reviews/${targetReviewId}/reports`, {
        reason: reportReason,
      });
      alert("通報が受理されました。");
      setIsReportModalOpen(false);
    } catch (err) {
      alert("通報受付中にエラーが発生しました。");
    }
  };

  const confirmCommentDelete = async () => {
    if (!targetCommentId) return;
    try {
      // 댓글 삭제 API 호출 (백엔드 경로에 맞춰 확인 필요)
      await api.delete(`/reviews/comments/${targetCommentId}`);
      setIsCommentDeleteModalOpen(false);
      setTargetCommentId(null);
      // 데이터 갱신 (현재 코드의 reload 방식 유지)
      window.location.reload();
    } catch (err) {
      alert("コメントの削除中にエラーが発生しました。");
    }
  };

  const handleUpdateComment = async (commentId: number, content: string) => {
    try {
      // 댓글 수정 API 엔드포인트 (백엔드 설계에 맞춰 확인)
      await api.put(`/reviews/comments/${commentId}`, {
        content: content,
      });
      // 수정 후 데이터 갱신
      window.location.reload();
    } catch (err) {
      alert("コメント의 수정 중에 오류가 발생했습니다.");
    }
  };

  const fullImageUrl = animation?.imagePath
    ? animation.imagePath.startsWith("http")
      ? animation.imagePath
      : `${VITE_IMAGE_BASE_URL}${animation.imagePath}`
    : null;

  if (loading) return <div>ロード中</div>;
  if (!animation) return <div>データが見つかりません。</div>;

  return (
    <div className="min-h-screen bg-white">
      {/* 1. 히어로 섹션 */}
      <div className="relative h-[400px] w-full overflow-hidden bg-gray-900">
        <img
          src={animation.imageUrl || fullImageUrl}
          alt="backdrop"
          className="w-full h-full object-cover opacity-30 blur-xl scale-110"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="max-w-6xl w-full px-6 flex flex-col md:flex-row gap-8 items-center md:items-end pb-10">
            <div className="w-56 md:w-64 aspect-[3/4] flex-shrink-0 shadow-2xl rounded-xl overflow-hidden border-4 border-white/20 translate-y-4">
              <img
                src={`${fullImageUrl}?w=500`}
                alt={animation.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 text-white text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {animation.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start mb-6">
                <span className="text-white/70 font-bold">タグ</span>
                <div className="flex flex-wrap gap-2">
                  {(animation.tagNames || animation.tags)?.map(
                    (tag: any, i: number) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-sm transition-all cursor-pointer"
                        onClick={() =>
                          navigate(`/search?tagIds=${tag.tagId || tag}`)
                        }
                      >
                        # {tag.tagName || tag}
                      </span>
                    ),
                  )}
                </div>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-4 text-lg">
                <span className="text-yellow-400 font-bold text-2xl">
                  ★ {animation.averageRating?.toFixed(1) || "0.0"}
                </span>
                <span className="opacity-70">|</span>
                <span>{animation.reviewCount || 0}件のレビュー</span>
                <span className="opacity-70">|</span>
                <span>{animation.bookmarkCount || 0}人のお気に入り</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="md:col-span-2 flex flex-col gap-8">
          <section>
            <h2 className="text-2xl font-bold mb-4 border-l-4 border-primary pl-4">
              あらすじ
            </h2>
            <p className="text-gray-600 leading-relaxed text-lg whitespace-pre-wrap">
              {animation.summary || "등록된 줄거리가 없습니다."}
            </p>
          </section>

          <section className="bg-gray-50 p-6 rounded-2xl">
            <h3 className="font-bold text-lg mb-4">詳細情報</h3>
            <div className="grid grid-cols-2 gap-y-4 text-sm">
              <div className="flex flex-col">
                <span className="text-gray-400">製作会社</span>
                <span className="font-medium text-gray-800">
                  {animation.companyName || "情報なし"}
                </span>
              </div>
            </div>
          </section>

          {/* 리뷰 작성 폼 */}
          <section id="review-form" className="pt-10 border-t border-slate-100">
            <h2 className="text-2xl font-black mb-6 text-slate-800 flex items-center gap-3">
              <div className="w-2 h-8 bg-primary rounded-full" />
              コメントを加える{" "}
              <span className="text-slate-400 font-medium text-lg">
                レビュー作成
              </span>
            </h2>
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 font-bold text-xl flex-shrink-0">
                  U
                </div>
                <div className="flex-1 space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800"></span>
                      <StarRating
                        rating={reviewRating}
                        setRating={setReviewRating}
                      />
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <span
                        className={`text-sm font-bold ${reviewIsSpoiler ? "text-red-500" : "text-slate-400"}`}
                      >
                        <FaExclamationTriangle className="inline mb-1 mr-1" />{" "}
                        ネタバレ注意
                      </span>
                      <input
                        type="checkbox"
                        checked={reviewIsSpoiler}
                        onChange={(e) => setReviewIsSpoiler(e.target.checked)}
                        className="w-5 h-5 accent-red-500 rounded cursor-pointer"
                      />
                    </label>
                  </div>
                  <textarea
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    placeholder="この作品についての感想をお寄せください。"
                    className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-slate-700"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleSubmitReview}
                      className="px-6 py-2 bg-primary text-white font-bold rounded-xl hover:bg-primary-hover shadow-lg shadow-primary/20"
                    >
                      登録する
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 리뷰 리스트 */}
          <section className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard
                key={review.reviewId}
                review={review}
                onUpdate={handleUpdateReview}
                onDelete={() => {
                  setTargetReviewId(review.reviewId);
                  setIsDeleteModalOpen(true);
                }}
                // 댓글 삭제를 위한 핸들러 추가
                onCommentDelete={(commentId) => {
                  setTargetCommentId(commentId);
                  setIsCommentDeleteModalOpen(true);
                }}
                onCommentUpdate={handleUpdateComment}
                onReport={() => {
                  setTargetReviewId(review.reviewId);
                  setReportReason("");
                  setIsReportModalOpen(true);
                }}
              />
            ))}
          </section>

          {isCommentDeleteModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl text-center">
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">
                  <FaTrash />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">
                  コメント削除
                </h3>
                <p className="text-slate-500 mb-8">
                  本当にこのコメントを削除します가?
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsCommentDeleteModalOpen(false)}
                    className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl"
                  >
                    キャンセル
                  </button>
                  <button
                    onClick={confirmCommentDelete}
                    className="flex-1 py-3 bg-red-500 text-white font-bold rounded-xl"
                  >
                    削除
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 모달들 (신고/삭제) */}
          {isReportModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                    <FaFlag className="text-red-500" /> 通報する
                  </h3>
                  <button
                    onClick={() => setIsReportModalOpen(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <FaTimes size={20} />
                  </button>
                </div>
                <div className="space-y-3 mb-8">
                  {REPORT_REASONS.map((reason) => (
                    <label
                      key={reason.key}
                      className={`flex items-center p-4 rounded-xl border cursor-pointer transition-all ${reportReason === reason.key ? "border-red-500 bg-red-50 text-red-700 font-bold" : "border-slate-200 hover:bg-slate-50 text-slate-700"}`}
                    >
                      <input
                        type="radio"
                        name="reportReason"
                        value={reason.key}
                        checked={reportReason === reason.key}
                        onChange={(e) => setReportReason(e.target.value)}
                        className="hidden"
                      />
                      <div
                        className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${reportReason === reason.key ? "border-red-500" : "border-slate-300"}`}
                      >
                        {reportReason === reason.key && (
                          <div className="w-2 h-2 rounded-full bg-red-500" />
                        )}
                      </div>
                      {reason.label}
                    </label>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsReportModalOpen(false)}
                    className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200"
                  >
                    キャンセル
                  </button>
                  <button
                    onClick={handleSubmitReport}
                    disabled={!reportReason}
                    className="flex-1 py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 disabled:bg-slate-300 shadow-lg shadow-red-500/30"
                  >
                    通報する
                  </button>
                </div>
              </div>
            </div>
          )}
          {isDeleteModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl text-center">
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">
                  <FaTrash />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">
                  レビュー削除
                </h3>
                <p className="text-slate-500 mb-8">本当に削除しますか？</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsDeleteModalOpen(false)}
                    className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl"
                  >
                    キャンセル
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="flex-1 py-3 bg-red-500 text-white font-bold rounded-xl"
                  >
                    削除
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className="p-6 border border-gray-100 rounded-2xl shadow-sm">
            <h3 className="font-bold mb-4">ブックマーク</h3>
            <button
              onClick={handleBookMark}
              className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-opacity-90 transition-all"
            >
              {isBookmarked ? "お気に入りから解除" : "お気に入りに追加"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimationDetailPage;
