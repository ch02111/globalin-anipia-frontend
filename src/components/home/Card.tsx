import { useNavigate } from "react-router";

const Card = () => {
  const nav = useNavigate();
  return (
    <div className="group relative border border-input-border/50 rounded-2xl flex-1 min-h-60 min-w-85 transition-all duration-300 ease-out bg-white shadow-sm hover:shadow-[0_0_5px_5px_rgba(124,58,237,0.25)] hover:-translate-y-1 hover:border-primary/30 overflow-hidden">
      <div className="flex bg-slate-50/80 backdrop-blur-sm justify-between p-4 border-b border-input-border/60">
        <div className="text-text-main font-bold text-sm tracking-tight opacity-90 flex items-center gap-2">
          <span className="w-1 h-4 bg-primary rounded-full"></span>
          放送・配信時期
        </div>
        <div className="text-lg">📅</div>
      </div>

      <div className="p-6 space-y-5">
        <div>
          <h2 className="text-4xl font-black text-text-main tracking-tighter mb-2 italic">
            2025
          </h2>
          <div className="flex gap-3 text-text-sub/60 text-xs font-medium items-center">
            <div
              onClick={() => nav("/search?years=2025&yq=2025-3")}
              className="hover:text-primary cursor-pointer transition-colors"
            >
              秋アニメ
            </div>
            <div className="text-slate-200">|</div>
            <div
              onClick={() => nav("/search?years=2025&yq=2025-2")}
              className="hover:text-primary cursor-pointer transition-colors"
            >
              夏アニメ
            </div>
            <div className="text-slate-200">|</div>
            <div
              onClick={() => nav("/search?years=2025&yq=2025-1")}
              className="hover:text-primary cursor-pointer transition-colors"
            >
              春アニメ
            </div>
            <div className="text-slate-200">|</div>
            <div
              onClick={() => nav("/search?years=2025&yq=2025-4")}
              className="hover:text-primary cursor-pointer transition-colors"
            >
              冬アニメ
            </div>
          </div>
        </div>

        <div className="pt-2">
          <h2 className="text-4xl font-black text-text-main tracking-tighter mb-2 italic opacity-40 group-hover:opacity-100 transition-opacity">
            2024
          </h2>
          <div className="flex gap-3 text-text-sub/60 text-xs font-medium items-center">
            <div
              onClick={() => nav("/search?years=2025&yq=2024-3")}
              className="hover:text-primary cursor-pointer transition-colors"
            >
              秋アニメ
            </div>
            <div className="text-slate-200">|</div>
            <div
              onClick={() => nav("/search?years=2025&yq=2024-2")}
              className="hover:text-primary cursor-pointer transition-colors"
            >
              夏アニメ
            </div>
            <div className="text-slate-200">|</div>
            <div
              onClick={() => nav("/search?years=2025&yq=2024-1")}
              className="hover:text-primary cursor-pointer transition-colors"
            >
              春アニメ
            </div>
            <div className="text-slate-200">|</div>
            <div
              onClick={() => nav("/search?years=2025&yq=2024-4")}
              className="hover:text-primary cursor-pointer transition-colors"
            >
              冬アニメ
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;
