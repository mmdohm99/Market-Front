import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronRight, PackageX, Share2, ShieldCheck, ShoppingBag, Truck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import ProductGallery from "@/components/shop/product-gallery";
import ProductReviews from "@/components/shop/product-reviews";
import { ProductGrid } from "@/components/shop/product-card";
import SectionHeading from "@/components/shop/section-heading";
import Reveal from "@/components/common/reveal";
import QuantityStepper from "@/components/common/quantity-stepper";
import StarRating from "@/components/common/star-rating";
import Price from "@/components/common/price";
import EmptyState from "@/components/common/empty-state";
import { useQuery } from "@/hooks/use-query";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { getProductImages } from "@/lib/product-images";
import { discountPercent, effectivePrice, formatPrice } from "@/lib/format";
import { LOW_STOCK_THRESHOLD, STORE_NAME } from "@/lib/constants";
import { optimizeImage } from "@/lib/image";
import { useT } from "@/i18n";
import Seo, { breadcrumbSchema } from "@/components/seo/Seo";
import { absoluteUrl } from "@/lib/seo-config";

function ProductSeo({ product, images }) {
  const { t } = useT();
  const price = effectivePrice(product);
  const path = `/shop/product/${product._id}`;
  const description = (product.description || "").replace(/\s+/g, " ").trim().slice(0, 160) || t("seo.product.description");
  const gallery = (images?.length ? images : [product.image]).filter(Boolean).slice(0, 6).map((src) => optimizeImage(src, 1200));
  // Google needs a validity date for offers; refresh it every visit (one year ahead).
  const priceValidUntil = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);

  const productSchema = {
    "@type": "Product",
    "@id": `${absoluteUrl(path)}#product`,
    name: product.title,
    image: gallery,
    description,
    sku: String(product._id),
    category: product.category?.name,
    brand: product.brand?.name ? { "@type": "Brand", name: product.brand.name } : undefined,
    aggregateRating:
      product.reviewCount > 0
        ? { "@type": "AggregateRating", ratingValue: Number(product.averageReview).toFixed(1), reviewCount: product.reviewCount, bestRating: 5, worstRating: 1 }
        : undefined,
    offers: {
      "@type": "Offer",
      url: absoluteUrl(path),
      priceCurrency: "EGP",
      price,
      priceValidUntil,
      itemCondition: "https://schema.org/NewCondition",
      availability: product.totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: STORE_NAME },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "EG" },
      },
    },
  };

  const crumbs = breadcrumbSchema([
    { name: t("nav.home"), path: "/shop/home" },
    product.category?.slug
      ? { name: product.category.name, path: `/shop/listing?category=${product.category.slug}` }
      : { name: t("nav.shop"), path: "/shop/listing" },
    { name: product.title, path },
  ]);

  return (
    <Seo
      title={product.title}
      description={description}
      image={product.image}
      type="product"
      jsonLd={[productSchema, crumbs]}
      extraMeta={[
        { property: "product:price:amount", content: String(price) },
        { property: "product:price:currency", content: "EGP" },
        { property: "product:availability", content: product.totalStock > 0 ? "in stock" : "out of stock" },
      ]}
    />
  );
}

function ProductSkeleton() {
  return (
    <div className="container-page grid gap-10 pt-8 lg:grid-cols-2">
      <Skeleton className="aspect-[4/5] rounded-clay" />
      <div className="space-y-4 pt-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-12 w-4/5" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    </div>
  );
}

function ProductPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addToCart, pendingId } = useAddToCart();
  const { t } = useT();
  const [quantity, setQuantity] = useState(1);
  const { data, isLoading, error, refetch } = useQuery(`/shop/products/get/${productId}`);
  const product = data?.data;

  useEffect(() => setQuantity(1), [productId]);

  const { data: similarData } = useQuery("/shop/products/get", {
    params: { category: product?.category?.slug, limit: 5, sortBy: "bestselling" },
    enabled: Boolean(product?.category?.slug),
  });
  const similar = useMemo(
    () => (similarData?.data || []).filter((p) => p._id !== productId).slice(0, 4),
    [similarData, productId],
  );

  if (isLoading) return <ProductSkeleton />;
  if (error || !product) {
    return (
      <>
      <Seo title={t("product.notFound")} noindex />
      <EmptyState
        icon={PackageX}
        title={t("product.notFound")}
        description={error || t("product.notFoundText")}
        className="min-h-[60vh]"
        action={<Button asChild><Link to="/shop/listing">{t("product.browse")}</Link></Button>}
      />
      </>
    );
  }

  const images = getProductImages(product);
  const soldOut = product.totalStock <= 0;
  const lowStock = !soldOut && product.totalStock <= LOW_STOCK_THRESHOLD;
  const maxQty = Math.min(product.totalStock || 1, 50);
  const off = discountPercent(product);
  const busy = pendingId === product._id;

  const buyNow = async () => {
    if (await addToCart(product, quantity, { openCart: false })) navigate("/shop/checkout");
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast({ title: t("product.linkCopied") });
      }
    } catch {
      /* user cancelled */
    }
  };

  return (
    <div className="container-page pt-6">
      <ProductSeo product={product} images={images} />

      <nav aria-label={t("product.breadcrumb")} className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
        <Link to="/shop/home" className="hover:text-primary">{t("nav.home")}</Link>
        <ChevronRight className="rtl-flip h-4 w-4" />
        {product.category?.slug ? (
          <Link to={`/shop/listing?category=${product.category.slug}`} className="hover:text-primary">{product.category.name}</Link>
        ) : (
          <Link to="/shop/listing" className="hover:text-primary">{t("nav.shop")}</Link>
        )}
        <ChevronRight className="rtl-flip h-4 w-4" />
        <span className="truncate text-foreground">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <ProductGallery images={images} title={product.title} />

        <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {product.brand?.name && <Badge variant="secondary">{product.brand.name}</Badge>}
              {off > 0 && <Badge variant="sale">{t("product.save", { percent: off })}</Badge>}
              {soldOut && <Badge variant="muted">{t("product.soldOut")}</Badge>}
            </div>
            <h1 className="text-4xl font-semibold leading-tight sm:text-5xl" dir="auto">{product.title}</h1>
            {product.reviewCount > 0 && (
              <a href="#reviews-title" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
                <StarRating rating={product.averageReview} size="sm" /> {t("product.reviewsCount", { rating: product.averageReview?.toFixed(1), count: product.reviewCount })}
              </a>
            )}
          </div>

          <Price price={product.price} salePrice={product.salePrice} size="lg" />

          {product.description && (
            <p className="whitespace-pre-line leading-relaxed text-muted-foreground" dir="auto">{product.description}</p>
          )}

          <div className="clay space-y-5 p-5">
            {lowStock && (
              <p className="flex items-center gap-2 text-sm font-semibold text-warning">
                <Zap className="h-4 w-4" /> {t("product.hurry", { count: product.totalStock })}
              </p>
            )}
            {!soldOut && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-semibold">{t("product.quantity")}</span>
                <QuantityStepper value={quantity} max={maxQty} onChange={setQuantity} />
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Button size="lg" variant="outline" disabled={soldOut} loading={busy} onClick={() => addToCart(product, quantity)}>
                <ShoppingBag /> {t("product.addToBag")}
              </Button>
              <Button size="lg" disabled={soldOut || busy} onClick={buyNow}>
                {t("product.buyNow", { price: formatPrice(effectivePrice(product) * quantity) })}
              </Button>
            </div>
            <button type="button" onClick={share} className="flex w-full items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
              <Share2 className="h-4 w-4" /> {t("product.share")}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-3 rounded-2xl bg-tint-mint/70 p-4">
              <Truck className="h-5 w-5 shrink-0 text-success" /> {t("product.delivery")}
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-tint-sky/70 p-4">
              <ShieldCheck className="h-5 w-5 shrink-0" /> {t("product.cod")}
            </div>
          </div>
        </div>
      </div>

      <Reveal>
        <ProductReviews productId={product._id} average={product.averageReview} count={product.reviewCount} onReviewAdded={refetch} />
      </Reveal>

      {similar.length > 0 && (
        <section className="mt-20">
          <Reveal>
            <SectionHeading eyebrow={t("product.youMayLike")} title={t("product.moreFromCategory")} linkTo={`/shop/listing?category=${product.category.slug}`} />
          </Reveal>
          <ProductGrid products={similar} />
        </section>
      )}

      {/* Sticky buy bar for phones (sits above the bottom dock) */}
      {!soldOut && (
        <div className="fixed inset-x-3 bottom-[5.6rem] z-30 flex items-center gap-3 rounded-[1.4rem] bg-card/95 p-2 ps-4 shadow-clay backdrop-blur lg:hidden">
          <Price price={product.price * quantity} salePrice={product.salePrice > 0 ? product.salePrice * quantity : 0} className="flex-1" />
          <Button loading={busy} onClick={() => addToCart(product, quantity)}>
            <ShoppingBag /> {t("product.addToBag")}
          </Button>
        </div>
      )}
    </div>
  );
}

export default ProductPage;
