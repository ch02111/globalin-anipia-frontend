export interface Animation {
    animationId: number;
    title: string;
    imagePath: string;
    companyName: string;
    summary: string;
    quarters: number[];
    bookmarkCount: number;
    reviewCount: number;
    averageRating: number;
    releaseYear: number;
    tags: {tagId: number, tagName: string}[]
}

export interface SearchConditions {
  title: string;
  ratings: number[]; // [1, 2] -> 1점대, 2점대 선택
  companies: string[];
  tagNames: string[];
  quarters: number[];
  sort: 'recommended' | 'popular' | 'rating';
}