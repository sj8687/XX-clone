
export interface TrendingTopic {
  topic: string;
  category: string;
  tweets: number;
}



export interface Author {
  id: string;
  name: string;
  image?: string | null;
}

export interface Post {
  id: string;
  caption: string;
  imageUrl?: string | null;
  createdAt: string;
  likes: number;
  replies: number;
  subscribed: boolean;
  author: Author;
}

export interface CommentUser {
  id: string;
  name: string;
  image?: string | null;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: CommentUser;
}


export interface Author {
  id: string;
  name: string;
  image?: string | null;
}

export interface Post {
  id: string;
  caption: string;
  imageUrl?: string | null;
  createdAt: string;
  author: Author;
}

export interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  onCommentAdded?: () => void;
}



export interface LikeData {
  postId: string;
  likesCount: number;
}