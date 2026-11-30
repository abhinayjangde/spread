import { prisma } from "./db.js";
import type { Post, User } from "../generated/prisma/client.js";

type BatchFunction<K, V> = (keys: readonly K[]) => Promise<Map<K, V>>;

class BatchLoader<K, V> {
    private readonly pending = new Map<K, {
        promise: Promise<V>;
        resolve: (value: V) => void;
        reject: (error: unknown) => void;
    }>();
    private scheduled = false;

    public constructor(private readonly batch: BatchFunction<K, V>) {}

    public load(key: K): Promise<V> {
        const existing = this.pending.get(key);
        if (existing) return existing.promise;

        let resolve!: (value: V) => void;
        let reject!: (error: unknown) => void;
        const promise = new Promise<V>((promiseResolve, promiseReject) => {
            resolve = promiseResolve;
            reject = promiseReject;
        });
        this.pending.set(key, { promise, resolve, reject });
        this.schedule();
        return promise;
    }

    private schedule() {
        if (this.scheduled) return;
        this.scheduled = true;
        queueMicrotask(async () => {
            const entries = [...this.pending.entries()];
            try {
                const values = await this.batch(entries.map(([key]) => key));
                for (const [key, entry] of entries) {
                    entry.resolve(values.get(key) as V);
                    this.pending.delete(key);
                }
            } catch (error) {
                for (const [key, entry] of entries) {
                    entry.reject(error);
                    this.pending.delete(key);
                }
            } finally {
                this.scheduled = false;
                if (this.pending.size > 0) this.schedule();
            }
        });
    }
}

const createUserLoader = () => new BatchLoader<string, User | null>(async (ids) => {
    const users = await prisma.user.findMany({ where: { id: { in: [...ids] } } });
    return new Map(users.map((user) => [user.id, user]));
});

const createPostsLoader = () => new BatchLoader<string, Post[]>(async (authorIds) => {
    const posts = await prisma.post.findMany({
        where: { authorId: { in: [...authorIds] } },
        orderBy: { createdAt: "desc" },
    });
    const grouped = new Map<string, Post[]>();
    for (const post of posts) {
        const authorPosts = grouped.get(post.authorId) ?? [];
        authorPosts.push(post);
        grouped.set(post.authorId, authorPosts);
    }
    return new Map([...authorIds].map((id) => [id, grouped.get(id) ?? []]));
});

const createFollowersLoader = () => new BatchLoader<string, User[]>(async (userIds) => {
    const follows = await prisma.follow.findMany({
        where: { followingId: { in: [...userIds] } },
        include: { follower: true },
    });
    const grouped = new Map<string, User[]>();
    for (const follow of follows) {
        const followers = grouped.get(follow.followingId) ?? [];
        followers.push(follow.follower);
        grouped.set(follow.followingId, followers);
    }
    return new Map([...userIds].map((id) => [id, grouped.get(id) ?? []]));
});

const createFollowingLoader = () => new BatchLoader<string, User[]>(async (userIds) => {
    const follows = await prisma.follow.findMany({
        where: { followerId: { in: [...userIds] } },
        include: { following: true },
    });
    const grouped = new Map<string, User[]>();
    for (const follow of follows) {
        const following = grouped.get(follow.followerId) ?? [];
        following.push(follow.following);
        grouped.set(follow.followerId, following);
    }
    return new Map([...userIds].map((id) => [id, grouped.get(id) ?? []]));
});

const createLikeCountLoader = () => new BatchLoader<string, number>(async (postIds) => {
    const counts = await prisma.like.groupBy({
        by: ["postId"],
        where: { postId: { in: [...postIds] } },
        _count: { postId: true },
    });
    const countByPostId = new Map(counts.map(({ postId, _count }) => [postId, _count.postId]));
    return new Map([...postIds].map((postId) => [postId, countByPostId.get(postId) ?? 0]));
});

const createUserLikedPostLoader = (userId?: string) =>
    new BatchLoader<string, boolean>(async (postIds) => {
        if (!userId) return new Map([...postIds].map((postId) => [postId, false]));

        const likes = await prisma.like.findMany({
            where: { userId, postId: { in: [...postIds] } },
            select: { postId: true },
        });
        const likedPostIds = new Set(likes.map(({ postId }) => postId));
        return new Map([...postIds].map((postId) => [postId, likedPostIds.has(postId)]));
    });

export const createLoaders = (userId?: string) => ({
    userById: createUserLoader(),
    postsByAuthor: createPostsLoader(),
    followersByUser: createFollowersLoader(),
    followingByUser: createFollowingLoader(),
    likeCountByPost: createLikeCountLoader(),
    userLikedPost: createUserLikedPostLoader(userId),
});

export type Loaders = ReturnType<typeof createLoaders>;
