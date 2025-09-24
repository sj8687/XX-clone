
'use client';

import { useEffect, useState } from 'react';
import { Heart, MessageCircle, X } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { CgProfile } from 'react-icons/cg';
import axios from 'axios';
import { toast } from 'react-toastify';
import CommentModal from '../feed/CmtModal';
import { Comment, Post } from '@/types';



export default function TweetCard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

  const [isModalOpen, setIsModalOpen] = useState(false);

  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session || !session.user) {
      router.push('/signin');
    }
  }, [session, isPending, router]);



  const fetchPosts = async () => {
    try {
      const res = await axios.get('http://localhost:8080/post/post-get', {
        withCredentials: true,
      });

      if (res.data && Array.isArray(res.data.posts)) {
        const postsWithState = res.data.posts.map((post: any) => ({
          ...post,
          likes: post.likes || 0,
          replies: post.replies || 0,
          subscribed: false,
        }));
        setPosts(postsWithState);
      } else {
        console.error('Invalid response format:', res.data);
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  

  const fetchComments = async (postId: string) => {
    try {
      setLoadingComments(true);
      const res = await axios.post('http://localhost:8080/comment/get-comments',
        { postId }, 
        { withCredentials: true }
      );

      if (res.data.success) {
        setComments(res.data.comments);
      } else {
        toast.error('Failed to load comments');
      }
    } catch (err) {
      console.error('Error fetching comments:', err);
      toast.error('Error fetching comments');
    } finally {
      setLoadingComments(false);
    }
  };



const handleLike = (postId: string) => {
  setPosts((prev) =>
    prev.map((post) => {
      if (post.id === postId) {
        const isLiked = likedPosts.has(postId);
        const newLikes = isLiked ? post.likes - 1 : post.likes + 1;

        console.log(postId);
        

        setLikedPosts((prevSet) => {
          const updated = new Set(prevSet);
          if (isLiked) {
            updated.delete(postId);
          } else {
            updated.add(postId);
          }
          return updated;
        });

        return { ...post, likes: newLikes };
      }
      return post;
    })
  );

  axios.post(
    'http://localhost:8080/Likes/like',
    { postId },
    { withCredentials: true }
  ).catch(err => console.error('Error toggling like:', err));


};



// const fetchLike = async () => {
//   try {
//     const res = await axios.get('http://localhost:8080/Likes/like-get', {
//       withCredentials: true,
//     });

//     console.log(res);
    

//     if (res.data && Array.isArray(res.data.posts)) {
//       setPosts(res.data.posts);
//     } else {
//       console.error('Invalid response format:', res.data);
//     }
//   } catch (err) {
//     console.error('Error fetching posts:', err);
//   } finally {
//     setLoading(false);
//   }
// };


// useEffect(()=>{
//   fetchLike()
// },[])


  const handleToggleComments = (postId: string) => {
    if (selectedPostId === postId) {
      setSelectedPostId(null);
      setComments([]);
    } else {
      setSelectedPostId(postId);
      fetchComments(postId);
    }
  };

  const handleReply = (postId: string) => {
    setSelectedPostId(postId);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedPostId(null);
  };


  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (loading) {
    return (
      <p className="flex justify-center items-center h-dvh text-center text-gray-500">
        Loading posts...
      </p>
    );
  }


  return (
    <article className="border-b border-gray-200 dark:border-gray-800 p-4 transition-colors">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        {posts.length === 0 && (
          <p className="text-center text-gray-500">No posts yet.</p>
        )}

        {posts.map((post) => (
          <div
            key={post.id}
            className="border border-gray-200 rounded-2xl p-4 shadow-sm bg-white relative"
          >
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
                <div className="text-3xl">
                  <CgProfile />
                </div>
              )}
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">
                  {post.author.name.slice(0, 10)}
                </h3>
              </div>
            </div>

 
            {post.imageUrl && (
              <img
                src={post.imageUrl}
                alt="Post"
                className="w-full rounded-xl mb-3 object-cover cursor-pointer hover:opacity-90 transition"
                onClick={() => handleToggleComments(post.id)}
              />
            )}


            <p
              className="text-lg font-medium text-gray-800 mb-2 cursor-pointer  transition"
              onClick={() => handleToggleComments(post.id)}
            >
              {post.caption}
            </p>


            <div className="flex justify-between text-sm text-gray-500 mb-3">
              <span>{new Date(post.createdAt).toLocaleString()}</span>
            </div>


            <div className="flex gap-10 justify-normal max-w-md mt-3">

              <button
                onClick={() => handleReply(post.id)}
                className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors group"
              >
                <div className="p-2 rounded-full group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 transition-colors">
                  <MessageCircle className="w-5 h-5" />
                </div>
                {/* <span className="text-sm">{post.replies}</span> */}
              </button>


              <button
                onClick={() => handleLike(post.id)}
                className="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors group"
              >
                <div className="p-2 rounded-full group-hover:bg-red-50 dark:group-hover:bg-red-900/20 transition-colors">
                  <Heart className="w-5 h-5" />
                </div>
                <span className="text-sm">{formatNumber(post.likes)}</span>
              </button>


            </div>


            {selectedPostId && (
              <CommentModal
                isOpen={isModalOpen}
                onClose={handleClose}
                postId={selectedPostId}

              />
            )}



            {selectedPostId === post.id && (
              <div className="mt-4 border-t pt-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-gray-800">Comments</h4>
                  <button
                    onClick={() => handleToggleComments(post.id)}
                    className="text-gray-500 hover:text-red-500 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {loadingComments ? (
                  <p className="text-gray-500">Loading comments...</p>
                ) : comments.length === 0 ? (
                  <p className="text-gray-500">No comments yet.</p>
                ) : (
                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex p-2 space-x-3">
                        {comment.user.image ? (
                          <div>
                          <Image
                            src={comment.user.image}
                            alt={comment.user.name}
                            width={52}
                            height={52}
                            className="rounded-full"
                          />
                          </div>
                        ) : (
                          <CgProfile className="text-2xl text-gray-400" />
                        )}
                        <div className="bg-gray-100 rounded-xl px-3 py-2 w-full">
                          <div className="flex justify-between">
                            <span className="font-medium text-gray-800">
                              {comment.user.name}
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(comment.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-gray-700">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </article>
  );
}
