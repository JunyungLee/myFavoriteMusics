'use client';

import { useState, useRef } from 'react';
import { FloatingCard } from '@/components/FloatingCard';
import { extractYouTubeID, fetchVideoData } from '@/utils/youtube';
import { Song } from '@/types';
import { domToPng } from 'modern-screenshot';

export default function Home() {
  const [url, setUrl] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const defaultBg = '/helloKitty.jpg';
  const [bgImage, setBgImage] = useState(defaultBg);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const screenshotRef = useRef<HTMLDivElement>(null);

  // ✨ 캡쳐 실행 함수
  const captureScreen = async () => {
    if (!screenshotRef.current) return;

    try {
      const dataUrl = await domToPng(screenshotRef.current, {
        scale: 2,
        filter: (node) => {
          if (node instanceof HTMLElement && node.classList.contains('ignore-capture')) {
            return false;
          }
          return true;
        },
      });

      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'my-playlist-room.png';
      link.click();
    } catch (error) {
      console.error('캡쳐 실패:', error);
      alert('캡쳐 중 오류가 발생했습니다.');
    }
  };

  // ✨ 드래그가 끝났을 때 노래의 새 위치를 저장하는 함수
  const updateSongPosition = (id: string, x: number, y: number) => {
    setSongs((prev) =>
        prev.map((song) => (song.id === id ? { ...song, x, y } : song))
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (bgImage.startsWith('blob:')) {
        URL.revokeObjectURL(bgImage);
      }
      const imageUrl = URL.createObjectURL(file);
      setBgImage(imageUrl);
      e.target.value = '';
    }
  };

  const addSong = async () => {
    if (songs.length >= 10) {
      alert("최대 10개까지만 올릴 수 있어요! 🎀");
      return;
    }

    const vID = extractYouTubeID(url);
    if (!vID) {
      alert("유효한 유튜브 링크를 넣어주세요! 🎵");
      return;
    }

    const isDuplicate = songs.some(song => song.videoID === vID);
    if (isDuplicate) {
      alert("이미 추가된 노래입니다. 다른 링크를 넣어주세요! 💿");
      setUrl('');
      return;
    }

    const data = await fetchVideoData(vID);
    let newX = 0, newY = 0, isOverlapping = true, attempts = 0;

    while (isOverlapping && attempts < 100) {
      newX = Math.floor(Math.random() * 75) + 5;
      newY = Math.floor(Math.random() * 65) + 15;
      isOverlapping = songs.some(song => {
        const dx = Math.abs(song.x - newX);
        const dy = Math.abs(song.y - newY);
        return dx < 22 && dy < 18;
      });
      attempts++;
    }

    const newSong: Song = {
      id: Math.random().toString(36).substring(2, 9),
      videoID: vID,
      title: data?.title || "Unknown Title",
      channelTitle: data?.channelTitle || "Unknown Artist",
      x: newX, y: newY,
      rotation: Math.floor(Math.random() * 30) - 15,
    };

    setSongs((prev) => [...prev, newSong]);
    setUrl('');
  };

  const removeSong = (id: string) => {
    setSongs((prev) => prev.filter(song => song.id !== id));
  };

  const clearAllSongs = () => {
    if (songs.length === 0) return;
    if (confirm("새로운 플레이리스트를 만들건가요? 🧹")) {
      setSongs([]);
    }
  };

  return (
      <main ref={screenshotRef} className="relative w-full h-screen overflow-hidden bg-black">
        <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
            style={{ backgroundImage: `url(${bgImage})`, filter: 'brightness(0.4) blur(1px)' }}
        />

        {/* 상단 입력창 영역 */}
        <div className="ignore-capture absolute top-8 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-4">
          <div className="flex gap-2 bg-white/10 backdrop-blur-xl p-2 rounded-2xl border border-white/20 shadow-2xl">
            <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSong()}
                placeholder="유튜브 링크를 넣어주세요! 🎹"
                className="bg-transparent text-white px-4 py-2 outline-none w-80 placeholder:text-white/40"
            />
            <button
                onClick={addSong}
                className="bg-white text-black px-6 py-2 rounded-xl font-bold hover:bg-pink-500 hover:text-white transition-all active:scale-95 whitespace-nowrap min-w-[80px]"
            >
              추가
            </button>
            <button
                onClick={captureScreen}
                className="bg-emerald-500 text-white px-4 py-2 rounded-xl font-bold hover:bg-emerald-600 transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap"
            >
              📸 캡쳐
            </button>
          </div>
          <p className="text-white/40 text-[10px] tracking-widest font-bold uppercase text-center">
            Playlist: {songs.length} / 10
          </p>
        </div>

        {/* 둥둥 떠다니는 카드들 - onUpdate 함수 전달 */}
        {songs.map((song) => (
            <FloatingCard
                key={song.id}
                song={song}
                onRemove={removeSong}
                onUpdate={updateSongPosition}
            />
        ))}

        {/* 안내 문구 */}
        {songs.length === 0 && (
            <div className="ignore-capture absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-white/20 text-xl font-light tracking-[0.4em] animate-pulse">
                YOUR FAVORITE PLAYLIST
              </p>
            </div>
        )}

        {/* 오른쪽 하단 메뉴 */}
        <div className="ignore-capture absolute bottom-8 right-8 z-50 flex flex-col gap-3 items-end">
          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
          <div className="flex gap-2">
            <button
                onClick={clearAllSongs}
                className="px-4 py-2 bg-red-500/20 backdrop-blur-md text-red-400 text-xs rounded-full border border-red-500/30 hover:bg-red-500 hover:text-white transition-all font-bold"
            >
              Clear All 🧹
            </button>
            <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-white/10 backdrop-blur-md text-white text-xs rounded-full border border-white/20 hover:bg-white hover:text-black shadow-lg transition-all font-bold"
            >
              Choose Background 📸
            </button>
          </div>
        </div>
      </main>
  );
}