import { useNavigate } from "react-router-dom";
import { FaUserAlt } from "react-icons/fa";
import { FaSignOutAlt } from "react-icons/fa";
import { useUser } from "@/hooks/useUser";
const Header = () => {
    const nav = useNavigate();
    const user = useUser();

    const navigate = (e: React.MouseEvent<HTMLButtonElement>) => {
        nav(`/${e.currentTarget.name}`);
    };
    const handleLogout = () => {
        user.logout();
        nav('/');
    }

    return (
        <div className="bg-white text-black flex justify-between px-40 py-2">
            <section onClick={() => nav("/")} className="flex flex-col cursor-pointer">
                <h1 className="font-bold">AniPia</h1>
                <p className="self-end">FOR A-5 STUDIO</p>
            </section>

            <section className="flex items-center gap-3">
                <button name="helper" onClick={navigate} type="button">ヘルパー</button>

                <div className="flex gap-4 items-center">
                    {user.isLoggedIn ? <>
                        <FaUserAlt className="cursor-pointer" onClick={() => nav('/mypage')} />
                        <FaSignOutAlt className="cursor-pointer" onClick={handleLogout} />
                        {/* <button onClick={logout} className="bg-white border border-gray-300">ログアウト</button> */}
                    </> : <>
                        <div className="flex gap-4">
                            <button name="register" onClick={navigate} className="bg-white border border-gray-300">会員登録</button>
                            <button name="login" onClick={navigate} className="bg-primary hover:bg-primary-hover text-text-invert">ログイン</button>
                        </div>
                    </>}
                </div>
            </section>
        </div>
    );
};

export default Header;
