export type StoredImage = {
  url: string;
  provider: 'imgbb' | 'gridfs';
  /** Provider id (GridFS ObjectId or imgbb image id). */
  id: string;
  width: number;
  height: number;
  /** imgbb only: a page URL that lets the owner delete the image manually (imgbb has no delete API). */
  deleteUrl?: string;
};

/** Storage abstraction — swap providers (imgbb, GridFS, S3, Cloudinary…) without touching callers. */
export interface ImageStorage {
  readonly name: StoredImage['provider'];
  upload(data: Buffer, filename: string, meta: { width: number; height: number; contentType: string }): Promise<StoredImage>;
  remove(image: Pick<StoredImage, 'id' | 'provider'>): Promise<void>;
}
