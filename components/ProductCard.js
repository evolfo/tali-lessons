import React from "react";
import Link from 'next/link';
import NextImage from 'next/image';
import { Card, Button } from 'semantic-ui-react';
import { useShoppingCart } from '../contexts/CartContext';
import { useCartModal } from '../contexts/CartModalContext';

const ProductCard = ({ product, priority = false }) => {
  const { addItem, cartDetails, incrementItem } = useShoppingCart();
  const { openCart } = useCartModal();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartDetails[product.id]) {
      incrementItem(product.id);
    } else {
      addItem(product);
    }
    openCart();
  };

  const getOriginalPrice = () => {
    if (product.id.includes('_5')) return product.price / 0.95;
    if (product.id.includes('_10')) return product.price / 0.93;
    if (product.id.includes('_20')) return product.price / 0.90;
    return null;
  };

  const originalPrice = getOriginalPrice();

  const isSheetMusic = (() => {
    if (product.isSheetMusic) return true;
    const category = (product.category || product.type || '').toString().toLowerCase();
    if (category.includes('sheet')) return true;
    if (product.image && product.image.toString().toLowerCase().includes('sheet')) return true;
    return false;
  })();

  const titleId = `product-title-${product.id}`;
  const priceId = `product-price-${product.id}`;

  return (
    <Card raised className="product-card">
      <Link href={`/product/${product.id}`} className="product-card-details" aria-labelledby={`${titleId} ${priceId}`}>
        <div style={{
          position: 'relative',
          width: '100%',
          height: isSheetMusic ? '200px' : '250px',
          overflow: 'hidden'
        }}>
          <NextImage
            src={product.image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 300px"
            style={{ objectFit: 'cover' }}
          />
        </div>
        <div className="product-card-copy">
          <h3 id={titleId}>{product.name}</h3>
          <p className="product-card-prices">
            {originalPrice && <del>${(originalPrice / 100).toFixed(2)}</del>}
            <span id={priceId} className="product-card-price">${(product.price / 100).toFixed(2)}</span>
          </p>
          {product.description && <p className="product-card-description">{product.description}</p>}
        </div>
      </Link>
      <Card.Content extra>
        <Button primary fluid onClick={handleAddToCart} aria-label={`Add to Cart – ${product.name}`}>
          Add to Cart
        </Button>
      </Card.Content>
    </Card>
  );
};

export default ProductCard;
