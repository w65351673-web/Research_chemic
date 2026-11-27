import dbConnect from '@/lib/utils/db';
import Product from '@/models/Product';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://buyresearchchems.com';

export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    await dbConnect();
    const filter = /^[0-9a-f]{24}$/i.test(slug) ? { _id: slug } : { slug };
    const product = await Product.findOne(filter).select('name slug description images').lean();

    if (!product) {
      return {
        title: 'Product Not Found',
        description: 'The product you are looking for could not be found.',
        robots: { index: false },
      };
    }

    const text = (product.description || '').replace(/\s+/g, ' ').trim();
    const fallback = `Product information for ${product.name}.`;
    const shortDesc = text.length > 155
      ? text.match(/^.{1,154}?[.!?](?=\s|$)/)?.[0] || fallback
      : text || fallback;
    const productImage = product.images?.[0];
    const image = productImage || '/images/site-icon.png';
    const path = `/products/${encodeURIComponent(product.slug || slug)}`;

    return {
      metadataBase: new URL(BASE_URL),
      title: product.name,
      description: shortDesc,
      keywords: [],
      alternates: {
        canonical: path,
      },
      openGraph: {
        title: `${product.name} | BuyResearchChems`,
        description: shortDesc,
        url: path,
        type: 'website',
        images: [
          {
            url: image,
            alt: productImage ? product.name : 'BuyResearchChems site icon',
          },
        ],
      },
      twitter: {
        card: productImage ? 'summary_large_image' : 'summary',
        title: `${product.name} | BuyResearchChems`,
        description: shortDesc,
        images: [image],
      },
    };
  } catch {
    return {
      title: 'Product Information Unavailable',
      description: 'Product information is temporarily unavailable.',
      robots: { index: false },
    };
  }
}

export default function ProductLayout({ children }) {
  return children;
}
