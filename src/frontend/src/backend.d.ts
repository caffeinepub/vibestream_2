import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type CommentId = bigint;
export type Time = bigint;
export interface Comment {
    id: CommentId;
    post_id: PostId;
    author_name: string;
    body: string;
    created_at: Time;
}
export type PostId = bigint;
export interface Post {
    id: PostId;
    title: string;
    author_name: string;
    image_url?: string;
    video_blob?: ExternalBlob;
    tags: Array<string>;
    content_type: ContentType;
    description: string;
    created_at: Time;
    likes: bigint;
    category: Category;
    comments_count: bigint;
    article_body?: string;
}
export interface PostInput {
    title: string;
    author_name: string;
    image_url?: string;
    video_blob?: ExternalBlob;
    tags: Array<string>;
    content_type: string;
    description: string;
    category: string;
    article_body?: string;
}
export enum Category {
    crochetDesign = "crochetDesign",
    articles = "articles",
    cinema = "cinema",
    crafts = "crafts",
    aiAnimation = "aiAnimation",
    sports = "sports",
    dance = "dance",
    essays = "essays"
}
export enum ContentType {
    video = "video",
    article = "article",
    image = "image"
}
export interface backendInterface {
    addComment(postId: PostId, author_name: string, body: string): Promise<CommentId>;
    createPost(input: PostInput): Promise<PostId>;
    getAllPosts(): Promise<Array<Post>>;
    getCommentsByPost(postId: PostId): Promise<Array<Comment>>;
    getPostById(id: PostId): Promise<Post>;
    getPostsByCategory(category: string): Promise<Array<Post>>;
    getPostsByContentType(content_type: string): Promise<Array<Post>>;
    getTrendingPosts(): Promise<Array<Post>>;
    likePost(id: PostId): Promise<bigint>;
    searchPosts(keyword: string): Promise<Array<Post>>;
}
