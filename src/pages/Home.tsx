import Card from "@/components/home/Card";
import CompanyCard from "@/components/home/CompanyCard";
import LastCard from "@/components/home/LastCard";
import TagCard from "@/components/home/TagCard";
import MainBanner from "@/components/swiper/MainBanner";
import type { BannerItmes } from "@/types/home";
import api from "@/utils/axiosInterceptor";
import { useEffect, useRef, useState } from "react";
import { IoSearchSharp } from "react-icons/io5";
import { useNavigate } from "react-router";


const Home = () => {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [bannerItems, setBannerItems] = useState<BannerItmes | []>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const nav = useNavigate();
  const search = () => {
    if (searchKeyword.trim() === "") {
      alert("キーワードを入力してください。");
      return;
    }
    nav(`/search?title=${searchKeyword}`)
    setSearchKeyword('');
  }
  const getCuratedAnime = async () => {
    const res = await api.get('/animations/curated');
    setBannerItems(res.data.curatedAnimations);
  }

  useEffect(() => {
    getCuratedAnime();
  }, [])
  return (
    <div className="relative flex flex-col items-center gap-20 w-full pb-20 px-[25%]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-100 bg-gradient-to-b from-[#8b5cf6]/30 via-[#8b5cf6]/15 to-transparent z-10" />
      <div onClick={() => inputRef.current?.focus()} className="rounded-full bg-white flex items-center p-1 w-170 justify-between mt-10 z-11 transition-all duration-200 ease-out focus-within:shadow-[0_0_5px_5px_rgba(124,58,237,0.25)] focus-within:scale-[1.02]">

        <div className="flex items-center">
          <IoSearchSharp style={{ scale: 1.5, width: 50, color: 'gray' }} />
          <input onKeyDown={e => e.code === "Enter" && search()} ref={inputRef} value={searchKeyword} onChange={e => setSearchKeyword(e.target.value)} className="focus:border-0 outline-none" placeholder="Search anime..." />
        </div>
        <button onClick={search} className="bg-primary hover:bg-primary-hover text-text-invert rounded-full!">検索</button>
      </div>

      <h1 className="font-semibold text-text-main">AniPiaで今注目のアニメ</h1>

      <section>
        <MainBanner items={bannerItems} />
      </section>

      <h1 className="font-semibold text-text-main">アニメを探す</h1>
      <p >{new Date().getFullYear()}年 秋アニメ 夏アニメ 春アニメ 冬アニメ</p>

      <section className="flex flex-col gap-10">
        <div className="flex items-stretch gap-10 flex-wrap">
          {/* 무슨 역할인지 몰라서 일단 그냥 Card라고 지었슴.. */}
          <Card />
          <CompanyCard/>
        </div>
        <TagCard/>
      </section>

      <h1 className="font-semibold text-text-main">最近投稿された感想・レビュー</h1>

      <div>
        <LastCard />
      </div>
    </div>
  );
};
export default Home;
