import { FaStar } from 'react-icons/fa';
import api from '@/utils/axiosInterceptor';
import type { BookmarkAnimation } from '@/types/bookmarkanimation';
import { useUser } from "@/hooks/useUser";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

const BookmarkAnimationList = () => {
    const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL || "";
    const { user } = useUser();
    const nav = useNavigate();
    const [bmAnimation, setBmAnimation] = useState<BookmarkAnimation[]>([]);
    

    useEffect(() => {
        const fetchBookmarkedAnimations = async () => {
            try {
                const res = await api.get(`/users/${user?.sub}/bookmarks`);
                console.log("북마크한 애니메이션 목록:", res.data);
                setBmAnimation(res.data.content);
            }
            catch (e) {
                console.error("Failed to fetch bookmarked animations:", e);
            }
        };
        fetchBookmarkedAnimations();
    }, [user]
    );
    
    return (
        <div className="w-full">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">

                {bmAnimation.map((animation) => (
                    <div key={animation.animationId} className="group relative flex flex-col gap-3 cursor-pointer"
                    onClick={() => nav(`/animation/${animation.animationId}`)}>

                        <div className="relative w-full aspect-3/4 rounded-xl overflow-hidden shadow-md group-hover:shadow-xl group-hover:-translate-y-1 transition-all duration-300">
                            <img
                                src={`${IMAGE_BASE_URL}${animation.thumbnailImagePath}?w=500`}
                                alt={animation.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />

                        </div>

                        <div>
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="font-bold text-text-main truncate pr-2 group-hover:text-primary transition-colors">
                                    {animation.title}r
                                </h3>
                                <div className="flex items-center gap-1 text-amber-500 text-sm font-bold shrink-0">
                                    <FaStar className="size-3" />
                                    <span>{animation.rating}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default BookmarkAnimationList;