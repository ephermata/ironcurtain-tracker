interface ResultItemProps {
  title: string;
  body: string;
  author: string;
  url: string;
  score: number;
  created_at: string;
  subreddit?: string;
}

export function ResultItem({ title, body, author, url, score, created_at, subreddit }: ResultItemProps) {
  const date = created_at ? new Date(created_at).toLocaleDateString() : "";
  const preview = body ? (body.length > 200 ? body.slice(0, 200) + "…" : body) : null;

  return (
    <div className="border border-gray-200 rounded-lg p-3 hover:border-gray-400 transition-colors">
      <a href={url} target="_blank" rel="noopener noreferrer" className="group">
        <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 line-clamp-2 leading-snug">
          {title}
        </p>
        {preview && (
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{preview}</p>
        )}
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
          <span className="font-medium text-gray-600">u/{author}</span>
          {subreddit && <span>r/{subreddit}</span>}
          <span>↑ {score}</span>
          <span>{date}</span>
        </div>
      </a>
    </div>
  );
}
