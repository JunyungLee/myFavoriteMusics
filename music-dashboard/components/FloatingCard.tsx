'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Song } from '@/types';

interface Props {
  song: Song;
  onRemove: (id: string) => void;
  // ✨ Home 컴포넌트에서 전달받은 위치 업데이트 함수 추가
  onUpdate: (id: string, x: number, y: number) => void;
}

export const FloatingCard = ({ song, onRemove, onUpdate }: Props) => {
  const [isHoveringDelete, setIsHoveringDelete] = useState(false);

  const goToYoutube = () => {
    if (!isHoveringDelete) {
      const url = `https://www.youtube.com/watch?v=${song.videoID}`;
      window.open(url, '_blank');
    }
  };

  return (
      <motion.div
          // ✨ 드래그 설정
          drag
          dragMomentum={false} // 던졌을 때 미끄러지지 않게 함
          // ✨ 드래그가 끝났을 때 현재 마우스 위치를 vw, vh 단위로 변환해서 저장
          onDragEnd={(_, info) => {
            // 픽셀 좌표를 화면 비율(vw, vh)로 계산하여 상위 상태 업데이트
            const newX = (info.point.x / window.innerWidth) * 100 - 10; // 카드 너비 절반 정도 보정
            const newY = (info.point.y / window.innerHeight) * 100 - 5; // 카드 높이 절반 정도 보정
            onUpdate(song.id, newX, newY);
          }}
          whileDrag={{ scale: 1.1, zIndex: 1000 }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{
            opacity: 1,
            scale: 1,
            // ✨ 고정된 x, y 좌표 사용
            x: `${song.x}vw`,
            y: [`${song.y}vh`, `${song.y + 1.5}vh`, `${song.y}vh`],
            rotate: [song.rotation, song.rotation + 2, song.rotation]
          }}
          transition={{
            y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 5, repeat: Infinity, ease: "easeInOut" },
            duration: 0.5
          }}
          style={{ position: 'absolute', left: 0, top: 0 }} // 기준점 고정
          className="cursor-pointer group"
          onTap={goToYoutube}
      >
        {/* ❌ 삭제 버튼 (캡처 시 제외 클래스 추가) */}
        <button
            onMouseEnter={() => setIsHoveringDelete(true)}
            onMouseLeave={() => setIsHoveringDelete(false)}
            onClick={(e) => {
              e.stopPropagation();
              onRemove(song.id);
            }}
            className="ignore-capture absolute -top-3 -right-3 bg-red-500 text-white rounded-full w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity z-[110] flex items-center justify-center text-sm shadow-lg border-2 border-white hover:bg-red-600 active:scale-90"
        >
          ×
        </button>

        <div className="relative w-48 h-28 rounded-xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.3)] border border-white/20 group-hover:border-pink-500 transition-all">
          <img
              src={`https://img.youtube.com/vi/${song.videoID}/mqdefault.jpg`}
              className="w-full h-full object-cover pointer-events-none select-none"
              alt={song.title}
          />
          <div className="absolute inset-x-0 bottom-0 bg-black/70 backdrop-blur-sm p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <p className="text-white text-[11px] font-bold truncate">{song.title}</p>
          </div>
        </div>
      </motion.div>
  );
};