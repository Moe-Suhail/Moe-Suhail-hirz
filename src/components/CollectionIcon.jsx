import React from "react";
import { BedDouble, BookOpenText, CloudRain, DoorOpen, Droplets, HandHeart, HeartHandshake, Moon, Plane, Shield, Sparkles, Sunrise } from "lucide-react";

export default function CollectionIcon({ id = "", label = "" }) {
  const key = `${id} ${label}`;
  if (/sleep|النوم/.test(key)) return <BedDouble size={18} aria-hidden="true" />;
  if (/wak|الاستيقاظ/.test(key)) return <Sunrise size={18} aria-hidden="true" />;
  if (/prayer|الصلاة/.test(key)) return <MosqueIcon />;
  if (/protect|التحصين/.test(key)) return <Shield size={18} aria-hidden="true" />;
  if (/forgiv|الاستغفار/.test(key)) return <HandHeart size={18} aria-hidden="true" />;
  if (/travel|السفر/.test(key)) return <Plane size={18} aria-hidden="true" />;
  if (/hijjah|الحجة/.test(key)) return <Moon size={18} aria-hidden="true" />;
  if (/wudu|الوضوء/.test(key)) return <Droplets size={18} aria-hidden="true" />;
  if (/rain|المطر/.test(key)) return <CloudRain size={18} aria-hidden="true" />;
  if (/home|المنزل/.test(key)) return <DoorOpen size={18} aria-hidden="true" />;
  if (/distress|الكرب|ease|التيسير/.test(key)) return <HeartHandshake size={18} aria-hidden="true" />;
  if (/istikhara|الاستخارة/.test(key)) return <BookOpenText size={18} aria-hidden="true" />;
  if (/mosque|المسجد/.test(key)) return <MosqueIcon />;
  return <Sparkles size={18} aria-hidden="true" />;
}

function MosqueIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v2M7 21v-6a5 5 0 0 1 10 0v6M4 21V9.5M20 21V9.5M3 21h18M4 9.5l0-1.5M20 9.5V8M10 21v-3a2 2 0 0 1 4 0v3" />
    </svg>
  );
}

