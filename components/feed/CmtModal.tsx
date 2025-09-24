"use client";

import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Textarea } from "@/components/ui/textarea";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import { Smile, X } from "lucide-react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { CommentModalProps } from "@/types";


export default function CommentModal({
  isOpen,
  onClose,
  postId,
  onCommentAdded,
}: CommentModalProps) {
  const [comment, setComment] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setComment((prev) => prev + emojiData.emoji);
  };

  const handlePostComment = async () => {
    if (!comment.trim()) return;

    setLoading(true);
    try {
      await axios.post(
        "http://localhost:8080/comment/comment",
        {
          postId,
          content: comment.trim(),
        },
        { withCredentials: true }
      );

      setComment("");
      setShowEmojiPicker(false);
      onClose();

      if (onCommentAdded) onCommentAdded();

      toast.success("added sucessfully")
    } catch (error) {
      console.error("Error posting comment:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40  bg-opacity-50 backdrop-blur-xs " />
        <Dialog.Content
          className="fixed inset-0 flex items-center justify-center z-50"
        >
          <div className="bg-white border dark:bg-gray-900 rounded-2xl p-6 w-full max-w-lg relative">
            <button
              onClick={onClose}
              className="absolute right-4 top-4 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-semibold mb-4">Add a Comment</h2>

            <Textarea
              placeholder="Write your comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mb-4"
            />

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Smile className="w-6 h-6 text-gray-600" />
              </button>

              <Button
                onClick={handlePostComment}
                disabled={loading || !comment.trim()}
              >
                {loading ? "Posting..." : "Post"}
              </Button>
            </div>

            {/* Emoji Picker */}
            <div>
              {showEmojiPicker && (
                <div className="z-50">
                  <EmojiPicker onEmojiClick={handleEmojiClick} />
                </div>
              )}

            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
