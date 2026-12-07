import { cloudinaryImageUrl } from '../../../lib/cloudinary';
import { readImage } from '../../../lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { key } = await params;
  const remote = cloudinaryImageUrl(key);
  if (remote) {
    return new Response(null, { status: 307, headers: { Location: remote, 'Cache-Control': 'public, max-age=300' } });
  }
  const image = await readImage(key);
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
