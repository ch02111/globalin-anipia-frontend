import ConfirmResetPassword from "@/pages/ConfirmResetPassword";
import EmailVerify from "@/pages/EmailVerify";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import AnimationDetail from "./pages/AnimationDetail";
import FindPassword from "./pages/FindPassword";
import Helper from "./pages/Helper";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MyPage from "./pages/MyPage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Register from "./pages/Register";
import SearchPage from "./pages/SearchPage";
import TermsOfService from "./pages/TermsOfService";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/find-pw" element={<FindPassword />} />
          <Route path="/mypage" element={<MyPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/animation/:id" element={<AnimationDetail />} />
          <Route path="/policy/TermsOfService" element={<TermsOfService />} />
          <Route path="/policy/PrivacyPolicy" element={<PrivacyPolicy />} />
          <Route path="/mypage" element={<MyPage />} />
          <Route path="/helper" element={<Helper />} />
          <Route path="/auth/verify" element={<EmailVerify />} />
          <Route
            path="/auth/password-reset/confirm"
            element={<ConfirmResetPassword />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
