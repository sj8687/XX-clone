'use client';

import { useEffect, useState } from 'react';
import { Image as ImageIcon, Smile, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import Image from 'next/image';
import { CgProfile } from 'react-icons/cg';
import EmojiPicker from "emoji-picker-react";
import { toast } from 'react-toastify';
import axios from "axios"



const MAX_CHARACTERS = 280;

export default function TweetComposer() {
  const [tweet, setTweet] = useState('');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const [showPicker, setShowPicker] = useState(false);


  const handleEmojiClick = (emojiObject: { emoji: string }) => {
    setTweet((prev) => prev + emojiObject.emoji);
    setShowPicker(false); 
  };


  const router = useRouter();

  const { data: session,isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session || !session.user) {
      router.push('/signin');
    }
  }, [session, isPending, router]);


  const remainingChars = MAX_CHARACTERS - tweet.length;
  const isOverLimit = remainingChars < 0;
  const isEmpty = tweet.trim().length === 0;

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];

    if (imageFiles.length >= 4) return;

    setImageFiles([...imageFiles, file]);
    setPreviewUrls([...previewUrls, URL.createObjectURL(file)]);
  };


  const removeImage = (index: number) => {
    const newFiles = imageFiles.filter((_, i) => i !== index);
    const newPreviews = previewUrls.filter((_, i) => i !== index);
    setImageFiles(newFiles);
    setPreviewUrls(newPreviews);
  };


  const handleTweet = async () => {
  if (isEmpty || isOverLimit || loading) return;

  setLoading(true);
  try {
    const formData = new FormData();
    formData.append("caption", tweet);

    if (imageFiles.length > 0) {
      imageFiles.forEach((file) => {
        formData.append("screenshot", file); 
      });
    }

    const res = await axios.post("http://localhost:8080/post/post", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      withCredentials: true, 
    });

    if (res.data.success) {
      toast.success("Post successfully done!");

      setTweet("");
      setImageFiles([]);
      setPreviewUrls([]);

      router.refresh();
    } else {
      toast.success(res.data.message || "Something went wrong!");
       setTweet("");
      setImageFiles([]);
      setPreviewUrls([]);
    }


  } catch (err: any) {
    console.error("Error posting tweet:", err);
    toast.error(err.response?.data?.message || "Server error occurred!");
    
  } finally {
    setLoading(false);
  }
};



  return (
    <div className="border-b border-gray-200 dark:border-gray-800 p-10">
      <div className="flex space-x-4">
        <div>
          {session?.user.image ? (
            <Image
              src={session?.user.image as string}
              alt={session?.user.name?.slice(0, 1) || 'U'}
              width={40}
              height={40}
              className="rounded-full"
            />
          ) : (
            <div className="text-3xl">
              <CgProfile />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <Textarea
            placeholder="What's happening?"
            value={tweet}
            onChange={(e) => setTweet(e.target.value)}
            className="p-0.5 resize-none border !text-[16px] placeholder:text-gray-500 focus:ring-0 focus:outline-none  min-h-[120px]"
          />

          {previewUrls.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {previewUrls.map((url, index) => (
                <div key={index} className="relative group">
                  <Image
                    src={url}
                    alt="Preview"
                    width={300}
                    height={200}
                    className="rounded-2xl object-cover w-full h-32"
                  />
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 w-8 h-8 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}



          <div className="flex items-center justify-between mt-4 pt-4">
            <div className="flex items-center space-x-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageAdd}
                className="hidden"
                id="image-upload"
              />

              <label
                htmlFor="image-upload"
                className="cursor-pointer p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors group"
              >
                <ImageIcon className="w-5 h-5 text-blue-500 group-hover:text-blue-600" />
              </label>

              <button
                type="button"
                onClick={() => setShowPicker((prev) => !prev)}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <Smile className="w-6 h-6 text-gray-500" />
              </button>

              {showPicker && (
                <div className="absolute mt-30 md:ml-23  z-50">
                  <EmojiPicker
                    onEmojiClick={handleEmojiClick}
                    height={350}
                    width={270}
                  />
                </div>
              )}

            </div>



            <div className="flex items-center space-x-3">
              {tweet.length > 0 && (
                <div className="flex items-center space-x-2">
                  <div className="relative w-8 h-8">
                    <svg className="w-8 h-8 transform -rotate-90">
                      <circle
                        cx="16"
                        cy="16"
                        r="14"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="transparent"
                        className="text-gray-200 dark:text-gray-700"
                      />
                      <circle
                        cx="16"
                        cy="16"
                        r="14"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="transparent"
                        strokeDashoffset={`${2 * Math.PI * 14 * (1 - Math.min(tweet.length / MAX_CHARACTERS, 1))}`}
                        className={`transition-all duration-200 ${isOverLimit
                            ? 'text-red-500'
                            : remainingChars <= 20
                              ? 'text-yellow-500'
                              : 'text-blue-500'
                          }`}
                      />
                    </svg>
                    {remainingChars <= 20 && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span
                          className={`text-xs font-bold ${isOverLimit ? 'text-red-500' : 'text-gray-500'
                            }`}
                        >
                          {remainingChars}
                        </span>
                      </div>


                    )}
                  </div>
                </div>
              )}

              <Button
                onClick={handleTweet}
                disabled={isEmpty || isOverLimit || loading}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-bold rounded-full px-6 transition-all duration-200 disabled:cursor-not-allowed"
              >
                {loading ? 'Posting...' : 'Tweet'}
              </Button>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
