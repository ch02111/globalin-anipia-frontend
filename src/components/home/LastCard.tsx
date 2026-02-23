import { FaCamera } from "react-icons/fa";
import { BiSolidConversation } from "react-icons/bi";
import { FaEarlybirds } from "react-icons/fa";
import { FaStar } from "react-icons/fa";
import api from "@/utils/axiosInterceptor";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
interface RecentReview {
    animationId: number;
    animationImagePath: string;
    animationTitle: string;
    content: string;
    createdAt: string;
    rating: number;
    reviewId: number;
}
const LastCard = () => {
    const nav = useNavigate();
    // const shareSns = (e: React.MouseEvent<SVGElement, MouseEvent>) => {
    //     alert(`[Log]: ${e.currentTarget.getAttribute('name')}`)
    // }
    const [recentReview, setRecentReview] = useState<RecentReview | null>(null);
    const [recentReviewAnimationCount, setRecentReviewAnimaionCount] = useState(0);
    const getRecentAnime = async () => {
        const res = await api.get('reviews/recent');
        setRecentReview(res.data[0]);
        console.log(res.data[0]);
        
        const res2 = await api.get(`/reviews/animations/${res.data[0].animationId}`)        
        setRecentReviewAnimaionCount(res2.data.page.totalElements);
    }

    //GPT 작성 함수 -> 작성자는 잘 모릅니다. 단어를 알아서 잘라서 두 string으로 분할하는 함수 (버그가 있을 수 있습니다.)
    function splitTitleSmart(text?: string): [string, string] {
        if (!text?.trim()) return ["", ""];
        const words = text.trim().split(/\s+/);
        if (words.length === 1) return [words[0], ""];

        const last = words[words.length - 1];
        const prev = words[words.length - 2];

        const isNumLike = (s: string) => /^\d+$/.test(s) || /^[ivxlcdm]+$/i.test(s);
        const isGroupWord = (s: string) =>
            /^(season|part|cour|vol\.?|volume|ep\.?|episode|chapter|ch\.?|s|ss)$/i.test(
                s.replace(/\.$/, "")
            );

        let take = 1;
        if (isNumLike(last)) take = 2;
        if (isNumLike(last) && isGroupWord(prev)) take = 2;

        const top = words.slice(0, words.length - take).join(" ");
        const bottom = words.slice(words.length - take).join(" ");
        return [top || words[0], bottom];
    }

    const [t1, t2] = useMemo(
        () => splitTitleSmart(recentReview?.animationTitle),
        [recentReview?.animationTitle]
    );


    useEffect(() => {
        getRecentAnime();
    }, [])
    return (
        <div onClick={()=>nav(`/animation/${recentReview?.animationId}`)} className="flex border border-input-border rounded-2xl p-10 shadow-2xl gap-20 flex-wrap cursor-pointer">
            <div className="flex flex-col gap-2 flex-2">
                <div className="font-bold">
                    <h1>{t1}</h1>
                    {t2 && <h1 className="text-blue-500">{t2}</h1>}
                </div>
                <div className="flex flex-col h-full">
                    <div className="text-text-sub mb-5">
                        {recentReview?.content}
                    </div>

                    <div className="mt-auto flex gap-5 flex-wrap">
                        <div className="bg-text-main text-white px-3 py-1 rounded-full flex items-center gap-2">
                            {[...Array(recentReview?.rating ?? 0)].map((_, i) => (
                                <FaStar key={i} className="size-3" color="#FFD230" />
                            ))}
                            <div>{recentReview?.rating}</div>
                        </div>

                        <div className="border rounded-full px-3 py-1 border-text-muted text-nowrap">
                            {recentReviewAnimationCount}件のレビュー
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex-1 p-3 flex flex-col justify-between items-center">
                <img className="w-full rotate-4 rounded-2xl" src={`${import.meta.env.VITE_IMAGE_BASE_URL}${recentReview?.animationImagePath}?w=500`} alt="이미지 Error 발생" />
                <div className="text-text-sub font-bold">
                    <div>SNSリンク</div>
                    <div className="flex gap-5 cursor-pointer">
                            <FaCamera name="camera" onClick={e => {e.stopPropagation(); window.open('https://www.instagram.com', '_blank', 'noopener, noreferrer')}} className="size-5" />
                        <BiSolidConversation name="message" onClick={e => {e.stopPropagation(); window.open('https://www.x.com', '_blank', 'noopener, noreferrer') }} className="size-5" />
                        <FaEarlybirds name="share" className="size-5" onClick={e => {e.stopPropagation(); window.open('https://www.facebook.com', '_blank', 'noopener, noreferrer') }} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default LastCard;