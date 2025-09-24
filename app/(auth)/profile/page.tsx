'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { CgProfile } from 'react-icons/cg';
import { X } from 'lucide-react';
import axios from 'axios';

interface Author {
  id: string;
  name: string;
  image?: string | null;
}

interface Post {
  id: string;
  caption: string;
  imageUrl?: string | null;
  createdAt: string;
  author: Author;
}

export default function ResponsiveNav() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1100);
    };

    handleResize();

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session || !session.user) {
      router.push("/signin");
    }
  }, [session, isPending, router]);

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

  if (!isMobile) return null;

  const route = () => {
    router.push("/")
  }

  async function logout() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/"); // redirect to login page
        },
      },
    });
  }



  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50">
        <div className="w-full sm:w-400 h-full bg-white dark:bg-gray-900 shadow-xl transform transition-transform overflow-y-auto scrollbar-hide">
          <div className="p-4">
            <div className="flex items-center  mb-8">
              <h2 className="text-xl font-bold">Account </h2>


              <button
                className="p-2 hover:bg-gray-100 border bg-gray-200 ml-2 dark:hover:bg-gray-800 rounded-full"
                onClick={logout}
              >
                Logout
              </button>
              <span className='flex justify-end items-end ml-40'>
                <button
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
                  onClick={route}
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
                <div className="text-gray-500 mt-1 text-sm">@{session?.user.email}</div>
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
    </>
  );
}
