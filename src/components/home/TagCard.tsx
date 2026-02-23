import type { Tags } from "@/types/home"
import api from "@/utils/axiosInterceptor";
import { useEffect, useState } from "react"
import { useNavigate } from "react-router";

const TagCard = () => {
    const nav = useNavigate();
    const [tags, setTags] = useState<Tags | []>([]);
    const getCompanies = async () => {
        const res = await api.get('/tags');
        setTags(res.data.content);
        console.log(res.data.content);

    }
    useEffect(() => { getCompanies() }, []);
    // useEffect(()=>console.log(companies),[companies]);
    return (
        <div className="border border-input-border/60 rounded-2xl flex-1 min-h-60 min-w-85 transition-all duration-300 ease-out bg-white overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-[0_0_5px_5px_rgba(124,58,237,0.25)]">

            {/* 상단 헤더 */}
            <div className="flex bg-slate-50/80 backdrop-blur-sm justify-between p-4 border-b border-input-border/60">
                <div className="text-text-main font-bold text-sm tracking-tight opacity-90 flex items-center gap-2">
                    <span className="w-1 h-4 bg-primary rounded-full"></span>
                    タグ
                </div>
                <div className="text-lg">🏷️</div>
            </div>

            {/* 태그 콘텐츠 */}
            <div className="p-6">
                <div className="flex flex-wrap gap-2 text-sm">
                    <div className="leading-relaxed break-all">
                        {tags.map((tag, index) => (
                            <span
                                key={index}
                                className="inline-block mr-1.5 mb-1.5 px-2 py-0.5 rounded-md bg-secondary/5 text-text-sub border border-input-border/30 hover:bg-primary/10 hover:text-primary hover:border-primary/20 transition-all cursor-pointer"
                                onClick={()=>nav(`/search?tagIds=${tag.tagId}`)}
                            >
                                # {tag.text}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TagCard;