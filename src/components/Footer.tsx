import { Link } from "react-router-dom";

const Footer = () => {

    return(
        <div className="flex justify-center items-center flex-col bg-gray-200 h-50 gap-5 border-t-1 border-gray-300">
            <div className="flex gap-5 font-bold text-gray-600">
                <a href="https://animestore.docomo.ne.jp/animestore/tp/">d-anime Store</a>
                <a href="https://video.unext.jp/">U-Next</a>
                <a href="https://www.netflix.com/">Netflix</a>
                <a href="https://www.primevideo.com/">Amazon Prime</a>
                <a href="https://www.disneyplus.com/">Disney</a>
                <a href="https://www.hulu.com/">Hulu</a>
            </div>
            <div className="w-170 bg-gray-300 h-0.5"></div>
            <div className="flex gap-4 text-gray-500">
                <Link to="/policy/TermsOfService" className="underline hover:text-black">利用規約</Link>
                <p>｜</p>
                <Link to="/policy/PrivacyPolicy" className="ml-1 underline hover:text-black">プライバシーポリシー</Link>
                <p>｜</p>
                <Link to="/helper" className="underline hover:text-black">ヘルパー</Link>
            </div>
            <div className="text-gray-400 font-medium">for A-5 studio © 2025. All right reserved.</div>
        </div>
    )
}

export default Footer;