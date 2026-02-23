import { useUser } from "@/hooks/useUser";
import { resolveUrl } from "@/shared/lib/cdn";
import { formatUtcToLocal } from "@/shared/lib/formatUtcToLocal";
import api from "@/utils/axiosInterceptor";
import { useEffect, useState } from "react";
import {
  FaCheck,
  FaExclamationTriangle,
  FaFlag,
  FaPen,
  FaThumbsUp,
  FaTrash,
} from "react-icons/fa";
import StarRating from "./StarRating";
type Review = {
  content: string;
  createdAt: string;
  isHidden: boolean;
  isSpoiler: boolean;
  likeCount: number;
  nickname: string;
  profileImagePath: string;
  rating: number;
  reviewId: number;
  userId: number;
};
type ReviewCardProps = {
  review: Review;
  onUpdate: (review: Review) => void;
  onDelete: () => void;
  onCommentDelete: (commentId: number) => void;
  onCommentUpdate: (commentId: number, content: string) => void;
  onReport: () => void;
};
type Comment = {
  commentId: number;
  reviewId: number;
  content: string;
  createdAt: string;
  userId: number;
  nickname: string;
  profileImagePath: string;
};

const ReviewCard = ({
  review,
  onUpdate,
  onDelete,
  onCommentDelete,
  onCommentUpdate,
  onReport,
}: ReviewCardProps) => {
  const [isRevealed, setIsRevealed] = useState(!review.isSpoiler);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(review.content);
  const [editRating, setEditRating] = useState(review.rating);
  const [editSpoiler, setEditSpoiler] = useState(review.isSpoiler);
  const [isComment, setIsComment] = useState(false);
  const [reviewComment, setReviewComment] = useState("");
  const user = useUser();
  const [comments, setComments] = useState<Comment[] | []>([]);

  // 좋아요 상태 로컬 관리 (백엔드 isLiked, likeCount 연동)
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(review.likeCount);

  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editCommentContent, setEditCommentContent] = useState("");

  const handleToggleLike = async () => {
    try {
      await api.post(`/reviews/${review.reviewId}/likes`);
      setLiked(!liked);
      setLikes(liked ? likes - 1 : likes + 1);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = () => {
    onUpdate({
      ...review,
      content: editContent,
      rating: editRating,
      isSpoiler: editSpoiler,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditContent(review.content);
    setEditRating(review.rating);
    setEditSpoiler(review.isSpoiler);
    setIsEditing(false);
  };
  const submitReviewComment = async () => {
    await api.post(`/reviews/${review.reviewId}/comments`, {
      content: reviewComment,
    });
    getReviewComment();
  };
  const getReviewComment = async () => {
    const res = await api.get(`/reviews/${review.reviewId}/comments`);
    setComments(res.data);
  };

  const startEditComment = (comment: Comment) => {
    setEditingCommentId(comment.commentId);
    setEditCommentContent(comment.content);
  };

  useEffect(() => {
    getReviewComment();
  }, []);
  return (
    <div
      className={`bg-white border ${isEditing ? "border-primary ring-1 ring-primary" : "border-slate-100"} rounded-3xl p-6 shadow-sm hover:shadow-md transition-all group/card`}
    >
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-full bg-indigo-50 text-primary flex items-center justify-center font-bold text-xl flex-shrink-0 border border-indigo-100 overflow-hidden">
          {review.profileImagePath ? (
            <img
              src={resolveUrl(review.profileImagePath)}
              className="w-full h-full object-cover"
              alt="profile"
            />
          ) : (
            review.nickname.slice(0, 1)
          )}
        </div>
        <div className="flex-1">
          {!isEditing ? (
            <>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-bold text-slate-800">
                    {review.nickname}
                  </h4>
                  <StarRating rating={review.rating} readonly />
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  {formatUtcToLocal(review.createdAt).dateTime}
                </div>
              </div>
              <div className="relative mt-3">
                {review.isSpoiler && !isRevealed ? (
                  <div
                    onClick={() => setIsRevealed(true)}
                    className="w-full p-6 bg-slate-50 rounded-xl text-center cursor-pointer hover:bg-slate-100 transition-colors border border-dashed border-slate-200"
                  >
                    <p className="text-slate-500 font-bold flex items-center justify-center gap-2 text-sm">
                      <FaExclamationTriangle className="text-red-500" />{" "}
                      ネタバレ (クリックして見る)
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {review.isSpoiler && (
                      <span className="text-red-500 text-xs font-bold block mb-1">
                        ⚠ ネタバレ解消
                      </span>
                    )}
                    {review.content}
                  </p>
                )}
              </div>
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-50">
                <button
                  onClick={handleToggleLike}
                  className={`flex items-center gap-1 transition-colors text-sm font-bold ${liked ? "text-primary" : "text-slate-400 hover:text-primary"}`}
                >
                  <FaThumbsUp /> {likes}
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsComment(!isComment)}
                    className="text-slate-300 hover:text-slate-500 text-xs font-bold transition-colors flex items-center gap-1"
                  >
                    <FaPen />
                    コメント
                  </button>
                  {Number(user.user?.sub) === review.userId && (
                    <>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="text-slate-300 hover:text-slate-500 text-xs font-bold transition-colors flex items-center gap-1"
                      >
                        <FaPen />
                        修正
                      </button>
                      <button
                        onClick={onDelete}
                        className="text-slate-300 hover:text-red-500 text-xs font-bold transition-colors flex items-center gap-1"
                      >
                        <FaTrash />
                        削除
                      </button>
                    </>
                  )}
                  <span className="text-slate-200">|</span>
                  <button
                    onClick={onReport}
                    className="flex items-center gap-1 text-slate-300 hover:text-red-500 transition-colors text-xs font-bold"
                  >
                    <FaFlag /> 通報
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <StarRating rating={editRating} setRating={setEditRating} />
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <span
                    className={`text-sm font-bold ${editSpoiler ? "text-red-500" : "text-slate-400"}`}
                  >
                    ネタバレ
                  </span>
                  <input
                    type="checkbox"
                    checked={editSpoiler}
                    onChange={(e) => setEditSpoiler(e.target.checked)}
                    className="w-4 h-4 accent-red-500"
                  />
                </label>
              </div>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full h-24 p-4 bg-slate-50 border border-slate-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-slate-700"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 bg-slate-100 text-slate-600 font-bold rounded-lg text-sm"
                >
                  キャンセル
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-primary text-white font-bold rounded-lg text-sm flex items-center gap-1"
                >
                  <FaCheck /> 保存
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {isComment ? (
        <>
          <div>
            <input
              className="border"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
            />
            <button onClick={submitReviewComment}>登録する</button>
          </div>
        </>
      ) : (
        <></>
      )}
      <div className="flex flex-col gap-5">
        {comments.map((comment) => (
          <div key={comment.commentId}>
            <div className="flex justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-indigo-50 text-primary flex items-center justify-center font-bold text-xl flex-shrink-0 border border-indigo-100 overflow-hidden">
                  {comment.profileImagePath ? (
                    <img
                      src={`${import.meta.env.VITE_IMAGE_BASE_URL}${comment.profileImagePath}`}
                      className="w-full h-full object-cover"
                      alt="profile"
                    />
                  ) : (
                    comment.nickname?.slice(0, 1)
                  )}
                </div>
                <h4 className="font-bold text-slate-800">{comment.nickname}</h4>
              </div>

              <div>
                {comment.userId === Number(user.user?.sub) && (
                  <div className="flex">
                    <button
                      onClick={() => startEditComment(comment)}
                      className="text-slate-300 hover:text-slate-500 text-xs font-bold transition-colors flex items-center gap-1"
                    >
                      <FaPen />
                      修正
                    </button>
                    <button
                      onClick={() => onCommentDelete(comment.commentId)}
                      className="text-slate-300 hover:text-red-500 text-xs font-bold transition-colors flex items-center gap-1"
                    >
                      <FaTrash />
                      削除
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="pl-15 mt-1">
              {editingCommentId === comment.commentId ? (
                <div className="mt-2 space-y-2">
                  <textarea
                    value={editCommentContent}
                    onChange={(e) => setEditCommentContent(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingCommentId(null)}
                      className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold"
                    >
                      キャンセル
                    </button>
                    <button
                      onClick={() => {
                        onCommentUpdate(comment.commentId, editCommentContent);
                        setEditingCommentId(null);
                      }}
                      className="px-3 py-1 bg-primary text-white rounded-lg text-xs font-bold"
                    >
                      保存
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-end">
                  <p className="text-slate-600 text-sm whitespace-pre-wrap">
                    {comment.content}
                  </p>
                  <span className="text-[10px] text-slate-400">
                    {formatUtcToLocal(comment.createdAt).dateTime}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewCard;
