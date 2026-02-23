/// <reference types="vite/client" />

interface ImportMetaEnv {
  // .env 파일에 있는 변수들을 여기에 정의합니다.
  // 주의: .env 값은 무조건 string 타입입니다.
  readonly VITE_BASE_URL: string;
  readonly VITE_IMAGE_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
