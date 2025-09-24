'use client';

import { useEffect, useState } from 'react';
import { Home, Search, Bell, Mail, Bookmark, User, MoreHorizontal, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { CgProfile } from 'react-icons/cg';
import Image from 'next/image';
import axios from 'axios';
import { Post } from '@/types';

const navigationItems = [
  { icon: Home, label: 'Home', active: true },
  { icon: Search, label: 'Explore', active: false },
  { icon: Bell, label: 'Notifications', active: false },
  { icon: Mail, label: 'Messages', active: false },
  { icon: Bookmark, label: 'Bookmarks', active: false },
  { icon: MoreHorizontal, label: 'More', active: false },
];




export default function Sidebar() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false); // State for toggling modal

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const {
    data: session,
    isPending,
    error,
    refetch
  } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session || !session.user) {
      router.push("/signin");
    }
  }, [session, isPending, router]);

  const handleProfileClick = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const fetchMyPosts = async () => {
    try {
      const res = await axios.get('http://localhost:8080/post/my-posts', {
        withCredentials: true,
      });

      if (res.data && Array.isArray(res.data.posts)) {
        setPosts(res.data.posts);
      } else {
        console.error("Invalid response format:", res.data);
      }
    } catch (err) {
      console.error("Error fetching user posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user) fetchMyPosts();
  }, [session?.user]);


  async function logout() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
        },
      },
    });
  }



  return (
    <>
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:h-screen lg:sticky lg:top-0 lg:border-r lg:border-gray-200 dark:lg:border-gray-800">
        <div className="flex-1 flex flex-col p-4">
          <div className="mb-8"></div>

          <nav className="flex-1">
            <ul className="space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <button
                      className={`w-full flex items-center px-4 py-3 rounded-full transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800 group ${item.active ? 'font-bold' : 'font-normal'
                        }`}
                      onMouseEnter={() => setHoveredItem(item.label)}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      <Icon
                        className={`w-6 h-6 mr-4 transition-transform duration-200 ${hoveredItem === item.label ? 'scale-110' : ''
                          }`}
                      />
                      <span className="text-xl">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-auto">
            <button
              className="w-full flex items-center p-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              onClick={handleProfileClick}
            >
              {session?.user.image ? (
                <Image
                  src={session?.user.image as string}
                  alt={session?.user.name as string}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              ) : (
                <div className="text-3xl">
                  <CgProfile />
                </div>
              )}
              <div className="ml-3 flex-1 text-left hidden lg:block">
                <div className="font-bold text-sm">{session?.user.name}</div>
                <div className="text-gray-500 text-sm">
                  @{session?.user.email.slice(0, 18)}
                </div>
              </div>
            </button>
          </div>
        </div>
      </aside>





      {isModalOpen && (
        <div className="fixed flex justify-center items-center inset-0 z-50 bg-black/50 ">
          <div className="w-200 h-170  bg-white dark:bg-gray-900 rounded-3xl shadow-xl transform transition-transform overflow-y-auto scrollbar-hide">
            <div className="p-4">
              <div className="flex items-center  mb-8">
                <h2 className="text-xl font-bold">Account Info</h2>


                <button
                  className="p-2 hover:bg-gray-100 border bg-gray-200 ml-2 dark:hover:bg-gray-800 rounded-full"
                  onClick={logout}
                >
                  Logout
                </button>
                <span className='flex justify-end items-end ml-130'>
                  <button
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
                    onClick={handleCloseModal}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </span>
              </div>



              <div className="flex items-center mb-4">
                {session?.user.image ? (
                  <Image
                    src={session.user.image as string}
                    alt={session.user.name?.slice(0, 1) || 'User'}
                    width={58}
                    height={58}
                    className="rounded-full"
                  />
                ) : (
                  <div className="text-3xl"><CgProfile /></div>
                )}
                <div className="ml-4">
                  <div className="font-bold">{session?.user.name}</div>
                  <div className="text-gray-500 mt-1 text-sm">@{session?.user.email.slice(0, 19)}</div>
                </div>
              </div>

              <div className="flex mt-4 space-x-4 mb-6">
                <div>
                  <span className="font-bold">{20}</span>
                  <span className="text-gray-500 ml-1">Following</span>
                </div>
                <div>
                  <span className="font-bold">{22}</span>
                  <span className="text-gray-500 ml-1">Followers</span>
                </div>
              </div>

              <div className="space-y-4">
                {loading ? (
                  <p className="text-center text-gray-500">Loading posts...</p>
                ) : posts.length === 0 ? (
                  <p className="text-center text-gray-500">No posts yet.</p>
                ) : (
                  posts.map((post) => (
                    <div key={post.id} className="border border-gray-200 rounded-2xl p-4 shadow-sm bg-white">
                      <div className="flex items-center space-x-3 mb-2">
                        {post.author.image ? (
                          <Image
                            src={post.author.image}
                            alt={post.author.name.slice(0, 1)}
                            width={32}
                            height={32}
                            className="rounded-full"
                          />
                        ) : (
                          <div className="text-3xl"><CgProfile /></div>
                        )}
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white">
                            {post.author.name.slice(0, 10)}
                          </h3>
                          {/* <span className="text-gray-500 text-sm">{post.author.id}</span> */}
                        </div>
                      </div>

                      {post.imageUrl && (
                        <img
                          src={post.imageUrl}
                          alt="Post"
                          className="w-full rounded-xl mb-3 object-cover"
                        />
                      )}

                      <p className="text-lg font-medium text-gray-800 mb-2">
                        {post.caption}
                      </p>

                      <div className="flex justify-between text-sm text-gray-500">
                        <span>{new Date(post.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
