export interface GalleryItem {
  readonly id: string
  readonly src: string
  readonly thumb: string
  readonly alt: string
  readonly width: number
  readonly height: number
  readonly caption?: string
}
