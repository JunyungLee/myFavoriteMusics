// src/utils/youtube.ts

// 1. URL에서 아이디 추출하는 함수 (export 필수!)
export const extractYouTubeID = (url: string): string | null => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

// 2. 유튜브 데이터 가져오는 함수 (export 필수!)
export const fetchVideoData = async (videoID: string) => {
  try {
    // API 키가 필요 없는 noembed 서비스 활용
    const response = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoID}`);
    const data = await response.json();

    return {
      title: data.title,
      channelTitle: data.author_name,
      thumbnail: `https://img.youtube.com/vi/${videoID}/maxresdefault.jpg`
    };
  } catch (error) {
    console.error("Fetch error:", error);
    return null;
  }
};