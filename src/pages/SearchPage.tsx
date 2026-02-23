import { useState, useEffect, useRef, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { IoSearchSharp, IoChevronBack, IoChevronForward } from "react-icons/io5";
import AniCard from "@/components/search/AniCard";
import api from "@/utils/axiosInterceptor";


// 1. 컴포넌트 외부에서 사용할 타입 정의
interface FilterSectionProps {
    title: string;
    children: React.ReactNode;
    showMore?: boolean;
    isExpanded?: boolean;
    onShowMore?: () => void;
    onReset?: () => void;
}

const SearchPage = () => {
    // URL을 읽고 쓰기 위한 훅
    const [searchParams, setSearchParams] = useSearchParams();
    const inputRef = useRef<HTMLInputElement>(null);

    // --- 데이터 및 UI 상태 ---
    const [animations, setAnimations] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // 페이징 상태
    const [totalPages, setTotalPages] = useState(0);
    // 태그 목록 상태
    const [allTags, setAllTags] = useState<any[]>([]);
    const [isTagExpanded, setIsTagExpanded] = useState(false);

    // 검색창 입력값 (엔터 치기 전까지 임시 저장)
    const [localSearchKeyword, setLocalSearchKeyword] = useState(searchParams.get("title") || "");

    // -----------------------------------------------------------------------
    // [1] URL 파라미터 파싱 (Single Source of Truth)
    // -----------------------------------------------------------------------
    const filters = useMemo(() => {
        // yq 파라미터 파싱 (예: "2025-1,2024-2")
        const yqParam = searchParams.get("yq")?.split(",") || [];
        const yearQuarters: Record<number, number[]> = {};

        yqParam.forEach(item => {
            const [y, q] = item.split("-").map(Number);
            if (!isNaN(y) && !isNaN(q)) {
                if (!yearQuarters[y]) yearQuarters[y] = [];
                yearQuarters[y].push(q);
            }
        });

        return {
            title: searchParams.get("title") || "",
            ratings: Number(searchParams.get("ratings")) || 0,
            years: searchParams.get("years")?.split(",").map(Number).filter(Boolean) || [],
            tagIds: searchParams.get("tagIds")?.split(",").map(Number).filter(Boolean) || [],
            yearQuarters,
            page: Number(searchParams.get("page")) || 0
        };
    }, [searchParams]);

    // 슬라이더 UI용 임시 상태
    const [tempRating, setTempRating] = useState(filters.ratings);

    // URL 변경 시 로컬 상태 동기화
    useEffect(() => {
        setLocalSearchKeyword(filters.title);
        setTempRating(filters.ratings);
    }, [filters.title, filters.ratings]);


    // -----------------------------------------------------------------------
    // [2] URL 업데이트 핸들러 (State 대신 URL을 수정)
    // -----------------------------------------------------------------------
    const updateURL = (newParams: Partial<typeof filters>) => {
        const params = new URLSearchParams(searchParams);

        if (newParams.title !== undefined) {
            newParams.title ? params.set("title", newParams.title) : params.delete("title");
        }
        if (newParams.ratings !== undefined) {
            newParams.ratings > 0 ? params.set("ratings", newParams.ratings.toString()) : params.delete("ratings");
        }
        if (newParams.years !== undefined) {
            newParams.years.length > 0 ? params.set("years", newParams.years.join(",")) : params.delete("years");
        }
        // 태그 ID 처리
        if (newParams.tagIds !== undefined) {
            newParams.tagIds.length > 0 ? params.set("tagIds", newParams.tagIds.join(",")) : params.delete("tagIds");
        }
        // 분기 처리 (yq)
        if (newParams.yearQuarters !== undefined) {
            const yqList: string[] = [];
            Object.entries(newParams.yearQuarters).forEach(([year, quarters]) => {
                quarters.forEach(q => yqList.push(`${year}-${q}`));
            });
            yqList.length > 0 ? params.set("yq", yqList.join(",")) : params.delete("yq");
        }

        if (newParams.page !== undefined) {
            params.set("page", newParams.page.toString());
        }

        setSearchParams(params, { replace: true });
    };

    // --- 각 필터별 핸들러 ---

    const handleTagToggle = (tagId: number) => {
        const next = filters.tagIds.includes(tagId)
            ? filters.tagIds.filter(id => id !== tagId)
            : [...filters.tagIds, tagId];
        updateURL({ tagIds: next });
    };

    const handleYearToggle = (year: number) => {
        const next = filters.years.includes(year)
            ? filters.years.filter(y => y !== year)
            : [...filters.years, year];
        updateURL({ years: next });
    };

    const handleQuarterToggle = (year: number, quarter: number) => {
        const currentQuarters = filters.yearQuarters[year] || [];
        const nextQuarters = currentQuarters.includes(quarter)
            ? currentQuarters.filter(q => q !== quarter)
            : [...currentQuarters, quarter];

        const nextYearQuarters = { ...filters.yearQuarters, [year]: nextQuarters };
        if (nextQuarters.length === 0) delete nextYearQuarters[year];
        updateURL({ yearQuarters: nextYearQuarters });
    };

    const handleSearch = () => {
        updateURL({ title: localSearchKeyword });
    };

    // -----------------------------------------------------------------------
    // [3] API 호출 (URL 변경 감지 시 실행)
    // -----------------------------------------------------------------------
    // --- API 호출 (URL 변경 감지 시 실행) ---
    useEffect(() => {
        const fetchResults = async () => {
            setLoading(true);
            try {
                // YearQuarters 데이터 가공
                const selectedYQYears = Object.keys(filters.yearQuarters);
                const rawQuarters = Array.from(
                    new Set(Object.values(filters.yearQuarters).flat())
                ).sort();

                // ✅ [수정 핵심] 숫자(1,2,3,4)를 Enum 이름(SPRING...)으로 변환
                const quarterMap: Record<number, string> = {
                    1: "SPRING",
                    2: "SUMMER",
                    3: "FALL",
                    4: "WINTER"
                };

                // [1, 4] -> ["SPRING", "WINTER"] 로 변환
                const quarterNames = rawQuarters
                    .map(q => quarterMap[q as number])
                    .filter(Boolean); // 혹시 모를 undefined 제거

                const apiYears = Array.from(new Set([...filters.years.map(String), ...selectedYQYears]));

                // yq 파라미터 생성 (백엔드 전송용)
                const yqList: string[] = [];
                Object.entries(filters.yearQuarters).forEach(([year, quarters]) => {
                    quarters.forEach(q => yqList.push(`${year}-${q}`));
                });

                const response = await api.get("/animations", {
                    params: {
                        title: filters.title,
                        minRatings: filters.ratings,
                        years: apiYears.join(","),
                        quarters: quarterNames.join(","), // ✅ 변환된 이름 전송
                        tagIds: filters.tagIds.join(","),
                        page: filters.page,
                        size: 20
                    }
                }); 

                if (response.data && response.data.content) {
                    setAnimations(response.data.content);
                    setTotalPages(response.data.page.totalPages || 0);
                } else {
                    setAnimations([]);
                }
            } catch (err) {
                console.error("Search Failed:", err);
                setAnimations([]);
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [searchParams]);

    useEffect(()=>{
         window.scrollTo({top: 0})
    },[animations])
    // --- 초기 태그 로딩 ---
    useEffect(() => {
        api.get("/tags", { params: { size: 100 } })
            .then(res => setAllTags(res.data?.content || []))
            .catch(console.error);
    }, []);

    const percentage = (tempRating / 5) * 100;

    return (
        <div className="min-h-screen bg-white">
            {/* 상단 검색바 */}
            <div className="w-full bg-gradient-to-b from-[#8b5cf6]/20 via-[#8b5cf6]/5 to-transparent pt-12 pb-16">
                <div className="max-w-7xl mx-auto px-6 flex flex-col items-center">
                    <div onClick={() => inputRef.current?.focus()} className="rounded-full bg-white flex items-center p-1 w-[600px] justify-between mt-10 z-11 transition-all duration-200 border border-gray-100 focus-within:shadow-lg focus-within:border-primary/50">
                        <div className="flex items-center flex-1">
                            <IoSearchSharp className="ml-4 text-gray-400 size-6" />
                            <input
                                ref={inputRef}
                                value={localSearchKeyword}
                                onChange={e => setLocalSearchKeyword(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && handleSearch()}
                                className="w-full px-3 py-2 outline-none text-lg bg-transparent"
                                placeholder="Search anime..."
                            />
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); handleSearch(); }} className="bg-primary hover:bg-primary-hover text-text-invert rounded-full!">
                            検索
                        </button>
                    </div>
                    <h1 className="font-semibold text-text-main mt-12 text-2xl">
                        {filters.title ? `"${filters.title}" 検索結果` : "すべてのアニメ"}
                    </h1>
                </div>
            </div>

            {/* 메인 콘텐츠 */}
            <div className="max-w-7xl mx-auto px-6 py-10 flex gap-10">
                <aside className="w-64 flex-shrink-0 flex flex-col gap-10">

                    {/* 평점 필터 */}
                    <FilterSection title="評点" onReset={() => updateURL({ ratings: 0 })}>
                        <div className="px-2 py-4">
                            <div className="flex justify-between items-end mb-4">
                                <span className="text-primary font-black text-3xl">
                                    {tempRating === 0 ? "ALL" : tempRating === 5 ? "5" : `${tempRating}+`}
                                </span>
                                <span className="text-gray-400 text-sm mb-1">点以上</span>
                            </div>
                            <input
                                type="range" min="0" max="5" step="1"
                                value={tempRating}
                                onChange={(e) => setTempRating(parseInt(e.target.value))}
                                onMouseUp={() => updateURL({ ratings: tempRating })}
                                onTouchEnd={() => updateURL({ ratings: tempRating })}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                style={{ background: `linear-gradient(to right, #e5e7eb ${percentage}%, #6366f1 ${percentage}%)` }}
                            />
                            <div className="flex justify-between mt-3 text-xs font-medium text-gray-400">
                                {[0, 1, 2, 3, 4, 5].map(n => <span key={n}>{n}</span>)}
                            </div>
                        </div>
                    </FilterSection>

                    {/* 연도/분기 필터 */}
                    <FilterSection title="放送期間" onReset={() => updateURL({ years: [], yearQuarters: {} })}>
                        {[2025, 2024].map(year => (
                            <div key={year} className="flex flex-col gap-3 mb-2">
                                <Checkbox
                                    label={`${year}年`}
                                    checked={filters.years.includes(year)}
                                    onChange={() => handleYearToggle(year)}
                                />
                                {filters.years.includes(year) && (
                                    <div className="ml-6 grid grid-cols-2 gap-2 p-3 bg-gray-50 rounded-xl border border-gray-100">
                                        {[1, 2, 3, 4].map(quarter => (
                                            <label key={quarter} className="flex items-center gap-2 cursor-pointer group select-none">
                                                <input
                                                    type="checkbox"
                                                    checked={filters.yearQuarters[year]?.includes(quarter) || false}
                                                    onChange={() => handleQuarterToggle(year, quarter)}
                                                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                                />
                                                <span className="text-sm text-gray-500 group-hover:text-primary transition-colors">
                                                    {quarter === 1 && "春"}
                                                    {quarter === 2 && "夏"}
                                                    {quarter === 3 && "秋"}
                                                    {quarter === 4 && "冬"}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </FilterSection>

                    {/* 태그 필터 */}
                    <FilterSection
                        title="タグ"
                        showMore={allTags.length > 5}
                        isExpanded={isTagExpanded}
                        onShowMore={() => setIsTagExpanded(!isTagExpanded)}
                        onReset={() => updateURL({ tagIds: [] })}
                    >
                        {(isTagExpanded ? allTags : allTags.slice(0, 5)).map((tag) => (
                            <Checkbox
                                key={tag.tagId}
                                label={tag.text}
                                checked={filters.tagIds.includes(tag.tagId)}
                                onChange={() => handleTagToggle(tag.tagId)}
                            />
                        ))}
                    </FilterSection>
                </aside>

                <main className="flex-1">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
                        </div>
                    ) : (
                        <>
                            {/* 1. 애니메이션 리스트 (카드 그리드) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {animations.length > 0 ? (
                                    animations.map(ani => <AniCard key={ani.animationId} animation={ani} />)
                                ) : (
                                    <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl">
                                        <IoSearchSharp size={48} className="mb-4 opacity-20" />
                                        <p>検索結果がありません。</p>
                                    </div>
                                )}
                            </div>

                            {/* 2. ✅ 여기에 페이지네이션 추가 (카드가 있을 때만 표시) */}
                            {totalPages > 0 && animations.length > 0 && (
                                <div className="mt-16 flex justify-center items-center gap-2 pb-10">
                                    {/* 이전 버튼 */}
                                    <button
                                        onClick={() => updateURL({ page: filters.page - 1 })}
                                        disabled={filters.page === 0}
                                        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 transition-colors"
                                    >
                                        <IoChevronBack />
                                    </button>

                                    {/* 페이지 번호들 (현재 페이지 앞뒤로 2개씩만 보임) */}
                                    {[...Array(totalPages)].map((_, i) => {
                                        // 페이지가 너무 많으면 현재 페이지 주변만 보여주기
                                        if (i < filters.page - 2 || i > filters.page + 2) return null;

                                        return (
                                            <button
                                                key={i}
                                                onClick={() => updateURL({ page: i })}
                                                className={`w-10 h-10 rounded-lg border font-medium transition-all flex items-center justify-center ${
                                                    filters.page === i
                                                        ? "bg-primary text-white border-primary shadow-md"
                                                        : "bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary"
                                                }`}
                                            >
                                                {i + 1}
                                            </button>
                                        );
                                    })}

                                    {/* 다음 버튼 */}
                                    <button
                                        onClick={() => updateURL({ page: filters.page + 1 })}
                                        disabled={filters.page >= totalPages - 1}
                                        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 transition-colors"
                                    >
                                        <IoChevronForward />
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

// --- 소분류 컴포넌트들 ---

const FilterSection = ({ title, children, showMore, isExpanded, onShowMore, onReset }: FilterSectionProps) => (
    <div className="border-t border-gray-200 pt-6 first:border-t-0">
        <div className="flex justify-between items-center mb-4">
            <span className="font-bold text-lg text-gray-800">{title}</span>
            {onReset && <button onClick={onReset} className="text-[11px] text-gray-400 hover:text-primary transition-colors">Reset ↺</button>}
        </div>
        <div className="flex flex-col gap-3">
            {children}
        </div>
        {showMore && (
            <button onClick={onShowMore} className="mt-4 text-xs font-bold text-gray-400 hover:text-primary transition-colors flex items-center gap-1">
                {isExpanded ? "접기 ∧" : "더보기 ∨"}
            </button>
        )}
    </div>
);

const Checkbox = ({ label, checked, onChange }: any) => (
    <label className="flex items-center gap-3 cursor-pointer group select-none">
        <input
            type="checkbox"
            checked={checked}
            onChange={onChange}
            className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer transition-all"
        />
        <span className={`transition-colors text-sm ${checked ? 'text-primary font-bold' : 'text-gray-600 group-hover:text-primary'}`}>
            {label}
        </span>
    </label>
);

export default SearchPage;