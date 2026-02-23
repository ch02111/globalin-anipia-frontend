
export type BannerItem = {
  animationId: number;
  displayOrder: number;
  imagePath: string;
  title: string;
}
export type BannerItmes = [BannerItem]
export type Company = {
    companyId: number;
    name: string;
}
export type Companies = [Company]

export type Tag = {
    tagId: number;
    text: string;
}
export type Tags = [Tag]