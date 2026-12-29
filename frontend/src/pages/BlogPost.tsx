import { Link, useParams } from 'react-router-dom'
import { formatDate, useFetch, type Post } from '../api'
import { Markdown, usePageMeta } from '../components'

// Chinese has no spaces between words, so its characters are counted on their own.
const HAN = /\p{Script=Han}/gu

function readingMinutes(text: string) {
  const characters = text.match(HAN)?.length ?? 0
  const words = text.replace(HAN, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220 + characters / 400))
}

export default function BlogPost() {
  const { slug } = useParams()
  const { data: post, error } = useFetch<Post>(`/posts/${slug}`)
  usePageMeta(post?.title ?? 'Blog', post?.description ?? '')

  return (
    <article className="post">
      <header>
        <h1>{error ? 'This post isn’t here' : post?.title}</h1>
        {post && <p>{formatDate(post.createdAt)}, {readingMinutes(post.content)} min read</p>}
        {error && <p>It may have moved or been unpublished.</p>}
      </header>
      {post?.coverImageUrl && <img className="cover" src={post.coverImageUrl} alt="" />}
      {post && <Markdown>{post.content}</Markdown>}
      <p><Link to="/blog">All posts</Link></p>
    </article>
  )
}
