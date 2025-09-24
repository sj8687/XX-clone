
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { trendingTopics } from '@/data/mockData';
import { MoreHorizontalIcon } from 'lucide-react';

export default function RightSidebar() {
  return (
    <aside className="hidden xl:block xl:w-80 xl:ml-8">
      <div className="sticky top-4 space-y-4">

        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl font-bold">What's happening</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {trendingTopics.map((topic, index) => (
              <div
                key={topic.topic}
                className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer border-b border-gray-100 dark:border-gray-800 last:border-b-0"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {index + 1} · {topic.category} · Trending
                    </div>
                    <div className="font-bold text-sm mt-1">{topic.topic}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {topic.tweets.toLocaleString()} Tweets
                    </div>
                  </div>
                  <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                    <MoreHorizontalIcon className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>
            ))}
            <div className="px-4 py-3">
              <button className="text-blue-500 hover:underline text-sm">
                Show more
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}