import { useState } from 'react'
import { Heart, MessageCircle, Share2, Users } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  PageHeader,
} from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'

interface Post {
  id: number
  author: string
  location: string
  time: string
  title: string
  body: string
  tags: string[]
  likes: number
  comments: number
  liked?: boolean
}

const demoPosts: Post[] = [
  {
    id: 1,
    author: 'Priya R.',
    location: 'Coimbatore',
    time: '2h ago',
    title: 'Mulching tip for tomato beds',
    body: 'Rice straw mulch cut evaporation by nearly 20% on our coastal plot this week. Also reduced soil splash — fewer early blight starts on lower leaves.',
    tags: ['Tomato', 'Mulching', 'Disease'],
    likes: 24,
    comments: 6,
  },
  {
    id: 2,
    author: 'Suresh K.',
    location: 'Madurai',
    time: '5h ago',
    title: 'Intercropping maize with cowpea',
    body: 'Tried a 2:1 maize–cowpea row pattern. Nitrogen look better mid-season and weed pressure dropped. Happy to share spacing diagram if anyone wants it.',
    tags: ['Maize', 'Intercropping'],
    likes: 41,
    comments: 12,
  },
  {
    id: 3,
    author: 'Anjali M.',
    location: 'Pollachi',
    time: 'Yesterday',
    title: 'Chili harvest timing before rain',
    body: 'Forecast says heavy rain Friday. We picked mature red chili this morning and left green fruit. Market price already climbed overnight.',
    tags: ['Chili', 'Weather', 'Market'],
    likes: 33,
    comments: 9,
  },
  {
    id: 4,
    author: 'Farmer Collective India',
    location: 'Tamil Nadu',
    time: '2d ago',
    title: 'Community drip kit bulk order',
    body: 'Organizing a group purchase for 16mm drip lines next week. Need 8 more farms to hit the wholesale bracket. Comment if interested.',
    tags: ['Irrigation', 'Community'],
    likes: 57,
    comments: 21,
  },
]

export default function CommunityPage() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [posts, setPosts] = useState(demoPosts)
  const [composer, setComposer] = useState('')

  const toggleLike = (id: number) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              liked: !p.liked,
              likes: p.liked ? p.likes - 1 : p.likes + 1,
            }
          : p
      )
    )
  }

  const sharePost = () => {
    setComposer('')
    toast('Post shared with the community (demo)', 'success')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('Farmers Community', 'రైతు సంఘం')}
        subtitle={t('Tips, market notes, and peer advice from growers nearby', 'సమీప రైతుల సలహాలు, మార్కెట్ విషయాలు & అనుభవాలు')}
      />

      <Card>
        <div className="flex gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800">
            <Users className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <textarea
              value={composer}
              onChange={(e) => setComposer(e.target.value)}
              rows={3}
              placeholder="Share a farming tip with the community…"
              className="w-full resize-none rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            <div className="mt-2 flex justify-end">
              <Button disabled={!composer.trim()} onClick={sharePost}>
                Post Tip
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {posts.map((post) => (
          <Card key={post.id}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800">
                  {post.author.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{post.author}</p>
                  <p className="text-xs text-gray-500">
                    {post.location} · {post.time}
                  </p>
                </div>
              </div>
            </div>
            <h3 className="text-base font-semibold text-gray-900">{post.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">{post.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} tone="neutral">
                  #{tag}
                </Badge>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
              <Button
                variant="ghost"
                size="sm"
                className={post.liked ? 'text-red-600' : ''}
                onClick={() => toggleLike(post.id)}
              >
                <Heart className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
                {post.likes}
              </Button>
              <Button variant="ghost" size="sm">
                <MessageCircle className="h-4 w-4" />
                {post.comments}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toast('Link copied (demo)', 'info')}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
