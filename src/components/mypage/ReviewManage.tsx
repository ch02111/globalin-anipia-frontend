import { FaStar } from "react-icons/fa";
import api from "@/utils/axiosInterceptor";
import type { MyReviews } from "@/types/myreviews";
import { useEffect, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { useNavigate } from "react-router";


const ReviewManage = () => {
    const [myReviews, setMyReviews] = useState<MyReviews[]>([]);
    const { user } = useUser();
    const nav = useNavigate();

    useEffect(() => {
        const fetchMyReviews = async () => {
            try {
                const userId = user?.sub;
                const response = await api.get<any>(`/users/${userId}/reviews`);
                setMyReviews(response.data.content);
                console.log("🔥 MY 리뷰 데이터:", response.data);
                console.log("타입 확인:", typeof myReviews);
            } catch (e) {
                console.error("Failed to fetch my reviews:", e);
            }
        };
        fetchMyReviews();
    }, [user]);

    return (
        <div className="w-full max-w-7xl mx-auto px-4 py-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">MY レビュー 管理</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
                {myReviews.map((review) => (
                    <article
                        key={review.reviewId}
                        className="group flex flex-col bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 overflow-hidden cursor-pointer"
                        
                    >
                        <div className="p-6 pb-4"
                        onClick={() => nav(`/animation/${review.animationId}`)}>
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                                    {review.animationTitle}
                                </h3>
                                <div className="bg-amber-50 px-2 py-1 rounded-lg border border-amber-100 flex items-center gap-2">
                                    <div>
                                        <FaStar color="#FFD230" />
                                    </div>
                                    <span className="font-bold text-amber-600 text-sm">{review.rating.toFixed(1)}</span>
                                </div>
                            </div>

                            <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">
                                {review.content}
                            </p>
                        </div>
                        <div className="mt-auto px-6 py-1 bg-card-bg border-t border-gray-100 flex justify-between items-center">
                            <button>Edit</button>
                            <button
                                className="text-red-500 hover:underline"
                                onClick={async () => {
                                    try {
                                        if(confirm("レビューを削除しますか？")) {
                                            await api.delete(`/reviews/${review.reviewId}`);
                                            setMyReviews(prev => prev.filter(r => r.reviewId !== review.reviewId));
                                        }
                                    } catch (e) {
                                        console.error("Failed to delete review:", e);
                                    }
                                }}
                            >Delete</button>
                        </div>
                    </article>
                ))}
                </div>
            </div>
            );
        };
export default ReviewManage;