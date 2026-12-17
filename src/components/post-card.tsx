import type { PostItem } from "@/data/posts";
import Link from "next/link";

export function PostCard({ post }: { post: PostItem }) {
  const date = new Date(post.date).toLocaleDateString("en-us", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return (
    <Link
      href={post.href}
      {...(post.external && { target: "_blank", rel: "noopener noreferrer" })}
      className="group flex flex-col gap-2"
    >
      <div className="aspect-[2/1] w-full overflow-hidden rounded-lg border bg-muted">
        {post.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center text-lg font-semibold tracking-tight text-muted-foreground">
            {post.title}
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {date}
        {post.external && " · on Medium ↗"}
      </p>
      <h3 className="font-semibold leading-snug tracking-tight line-clamp-2 group-hover:underline">
        {post.title}
      </h3>
      <p className="text-sm text-muted-foreground line-clamp-2">
        {post.summary}
      </p>
    </Link>
  );
}

export function PostGrid({ posts }: { posts: PostItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2">
      {posts.map((post) => (
        <PostCard key={post.href} post={post} />
      ))}
    </div>
  );
}
