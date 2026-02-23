import { useEffect } from "react";

export default function PrivacyPolicy() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  });

  return (
    <div className="relative w-full min-h-screen pb-20">
      {/* 배경 그라데이션 */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-full
        bg-gradient-to-b from-[#8B5CF6]/30 via-[#8B5CF6]/15 to-transparent z-0"
      />

      <div className="relative z-10 max-w-4xl mx-auto py-12 px-4">
        {/* 헤더 */}
        <div className="bg-white rounded-t-lg p-8 border-b border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            プライバシーポリシー
          </h1>
          <p className="text-sm text-gray-500">
            AniPia（以下「当サービス」）における、ユーザーの個人情報の取扱いについて以下のとおり定めます。
          </p>
        </div>

        {/* 본문 */}
        <div className="bg-white rounded-b-lg p-8 text-gray-700 space-y-8 leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第1条（収集する情報）
            </h2>
            <p className="mb-2">
              当サービスは、ユーザーが利用登録をする際に、以下の情報を収集することがあります。
            </p>
            <ul className="list-disc list-inside space-y-1 bg-gray-50 p-4 rounded-md text-sm">
              <li>メールアドレス</li>
              <li>ニックネーム</li>
              <li>プロフィール画像</li>
              <li>Cookieおよびアクセスログ</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第2条（利用目的）
            </h2>
            <p>収集した個人情報は、以下の目的で利用します。</p>
            <ul className="list-disc list-inside pl-4 mt-2 space-y-1 text-sm">
              <li>当サービスの提供・運営のため</li>
              <li>ユーザーからのお問い合わせに回答するため</li>
              <li>メンテナンス、重要なお知らせなど必要に応じたご連絡のため</li>
              <li>
                利用規約に違反したユーザーや、不正・不当な目的でサービスを利用しようとするユーザーの特定をし、ご利用をお断りするため
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第3条（個人情報の第三者提供）
            </h2>
            <p>
              当サービスは、次に掲げる場合を除いて、あらかじめユーザーの同意を得ることなく、第三者に個人情報を提供することはありません。
              ただし、個人情報保護法その他の法令で認められる場合を除きます。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第4条（Cookieについて）
            </h2>
            <p>
              当サービスでは、Google
              Analyticsなどのアクセス解析ツールや、ログイン状態の保持のためにCookie（クッキー）を使用しています。
              ユーザーはブラウザの設定によりCookieを無効にすることができますが、その場合、サービスの一部機能が利用できなくなる可能性があります。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第5条（お問い合わせ）
            </h2>
            <p>
              本ポリシーに関するお問い合わせは、当サービスの「お問い合わせフォーム」よりお願いいたします。
            </p>
          </section>

          <div className="pt-8 text-right text-sm text-gray-400">
            <p>2026年 2月 1日 制定</p>
          </div>
        </div>
      </div>
    </div>
  );
}
