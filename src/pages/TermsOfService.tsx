import { useEffect } from "react";

export default function TermsOfService() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  });

  return (
    <div className="relative w-full min-h-screen pb-20">
      {/* 배경 그라데이션 (문의하기 페이지와 통일) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-full
        bg-gradient-to-b from-[#8B5CF6]/30 via-[#8B5CF6]/15 to-transparent z-0"
      />

      <div className="relative z-10 max-w-4xl mx-auto py-12 px-4">
        {/* 헤더 */}
        <div className="bg-white rounded-t-lg p-8 border-b border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">利用規約</h1>
          <p className="text-sm text-gray-500">
            本利用規約（以下「本規約」）は、AniPia（以下「当サービス」）の利用条件を定めるものです。
          </p>
        </div>

        {/* 본문 */}
        <div className="bg-white rounded-b-lg p-8 text-gray-700 space-y-8 leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第1条（適用）
            </h2>
            <p>
              本規約は、ユーザーと当サービス運営者との間の、本サービスの利用に関わる一切の関係に適用されるものとします。
              ユーザーは、本サービスを利用することにより、本規約に同意したものとみなされます。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第2条（禁止事項）
            </h2>
            <p className="mb-2">
              ユーザーは、本サービスの利用にあたり、以下の行為をしてはなりません。
            </p>
            <ul className="list-disc list-inside space-y-1 bg-gray-50 p-4 rounded-md text-sm">
              <li>法令または公序良俗に違反する行為</li>
              <li>犯罪行為に関連する行為</li>
              <li>
                当サービスのサーバーまたはネットワークの機能を破壊したり、妨害したりする行為
              </li>
              <li>他のユーザーに関する個人情報等を収集または蓄積する行為</li>
              <li>
                当サービスのサービスに関連して、反社会的勢力に対して直接または間接に利益を供与する行為
              </li>
              <li>
                <span className="font-semibold text-red-500">
                  著作権、商標権、他者の知的財産権を侵害する行為
                </span>
              </li>
              <li>
                <span className="font-semibold">
                  過度なネタバレを含む投稿を、ネタバレ防止機能を使用せずに行う行為
                </span>
              </li>
              <li>その他、運営者が不適切と判断する行為</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第3条（投稿データの権利）
            </h2>
            <p>
              ユーザーが投稿したレビューやコメントの著作権はユーザーに帰属します。
              ただし、運営者は、当サービスの運営、宣伝、改良のために、投稿されたコンテンツを無償で利用（複製、修正、配布等）できるものとします。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第4条（免責事項）
            </h2>
            <p>
              当サービスは、ユーザー間において生じたトラブル（ネタバレによる被害を含む）について一切の責任を負いません。
              また、運営者は、予告なく本サービスの内容を変更し、または提供を中止することができるものとします。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2 border-l-4 border-[#8B5CF6] pl-3">
              第5条（準拠法・裁判管轄）
            </h2>
            <p>
              本規約の解釈にあたっては、日本法を準拠法とします。
              本サービスに関して紛争が生じた場合には、運営者の所在地を管轄する裁判所を専属的合意管轄とします。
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
