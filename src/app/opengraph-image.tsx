import { ImageResponse } from 'next/og';
import { getProfile } from '@/modules/content/content.service';

export const alt = 'Portfolio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Dynamic Open Graph card generated from the current profile. */
export default async function OpengraphImage() {
  const profile = await getProfile();
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: 'radial-gradient(circle at 15% 20%, #1e3a8a 0%, transparent 45%), radial-gradient(circle at 85% 80%, #581c87 0%, transparent 45%), #03050c',
          color: '#e8ecf8',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 8, color: '#22d3ee', textTransform: 'uppercase' }}>Future OS · 2040</div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 20, lineHeight: 1.05 }}>{profile.name}</div>
        <div style={{ fontSize: 38, marginTop: 18, color: '#c7d2fe' }}>{profile.headline}</div>
        {profile.location && <div style={{ fontSize: 26, marginTop: 30, color: '#9aa6c4' }}>{profile.location}</div>}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 8, background: 'linear-gradient(90deg, #22d3ee, #3b82f6, #a855f7, #e879f9)' }} />
      </div>
    ),
    size,
  );
}
