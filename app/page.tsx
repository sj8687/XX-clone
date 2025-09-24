
import FeedHeader from '@/components/feed/FeedHeader';
import MobileNav from '@/components/Layout/Mobile';
import RightSidebar from '@/components/Layout/RightSidebar';
import Sidebar from '@/components/Layout/Sidebar';
import TweetCard from '@/components/Tweet/TweetCard';
import TweetComposer from '@/components/Tweet/TweetComposer';

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <MobileNav />
      
      <div className="flex max-w-7xl mx-auto">
        <Sidebar />
        
        <main className="flex-1 min-w-0 border-x border-gray-200 dark:border-gray-800 lg:max-w-2xl mb-16 lg:mb-0">
          <FeedHeader />
          <TweetComposer />
          <TweetCard />
        </main>
        
        <RightSidebar />
      </div>
    </div>
  );
}