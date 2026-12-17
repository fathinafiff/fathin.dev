import BlurFade from "@/components/magicui/blur-fade";
import { PostGrid } from "@/components/post-card";
import { getAllPosts } from "@/data/posts";

export const metadata = {
  title: "Blog",
  description: "My thoughts on software development, life, and more.",
};

export const revalidate = 3600;

const BLUR_FADE_DELAY = 0.04;

export default async function BlogPage() {
  const posts = await getAllPosts();

  return (
    <section>
      <BlurFade delay={BLUR_FADE_DELAY}>
        <h1 className="font-medium text-2xl mb-8 tracking-tighter">blog</h1>
      </BlurFade>
      <BlurFade delay={BLUR_FADE_DELAY * 2}>
        <PostGrid posts={posts} />
      </BlurFade>
    </section>
  );
}
