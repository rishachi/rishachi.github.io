import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { Observer } from 'gsap/Observer';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, Flip, Observer, CustomEase);

// Snappy 2D keyframe animation snap easing (fast deceleration, crisp settle)
export const EASE_ANIME_SNAP = CustomEase.create('animeSnap', 'M0,0 C0.12,0.88 0.2,1 1,1');

// Brutalist shutter wipe curve for X-Sheet curtains and Flip sheets
export const EASE_SHUTTER = CustomEase.create('shutter', 'M0,0 C0.76,0 0.24,1 1,1');

export { gsap, ScrollTrigger, Flip, Observer, CustomEase };
