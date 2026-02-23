import { Outlet } from "react-router";
import Footer from "./Footer";
import Header from "./Header";

const Layout = () => {

    return (
        <div className="flex flex-col min-h-screen">
            <header>
                <Header/>
            </header>
            <main className="flex-1 flex flex-col bg-background">
                {/* 동적으로 나오는 메인 페이지에요 */}
                <Outlet />  
            </main>
            <footer>
                <Footer />
            </footer>
        </div>

    )
}

export default Layout;