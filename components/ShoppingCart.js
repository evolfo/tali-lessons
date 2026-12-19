import React from "react";
import { Modal, Button, List, Header, Input } from 'semantic-ui-react';
import SvgIcon from './SvgIcon';
import { useShoppingCart } from '../contexts/CartContext';
// Styles only the cart modal needs (loaded when the bag first opens, not on every page)
import 'semantic-ui-css/components/dimmer.min.css';
import 'semantic-ui-css/components/modal.min.css';
import 'semantic-ui-css/components/transition.min.css';
import 'semantic-ui-css/components/input.min.css';

const ShoppingCart = ({ open, onClose }) => {
  const { cartCount, cartDetails, removeItem, totalPrice, setItemQuantity } = useShoppingCart();

  const handleCheckout = async () => {
    try {
      const items = Object.values(cartDetails).map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        id: item.id,
        pdfFile: item.pdfFile,
      }));

      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(items),
      });

      // Check content type before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response:', text.substring(0, 500));
        throw new Error(`Server returned ${response.status}: ${text.substring(0, 100)}`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Checkout failed');
      }

      window.location.href = `/checkout?client_secret=${data.clientSecret}`;
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Checkout error: ' + error.message);
    }
  };

  const updateQuantity = (itemId, newQuantity) => {
    const qty = parseInt(newQuantity, 10);
    if (qty > 0) {
      setItemQuantity(itemId, qty);
    }
  };

  return (
    <Modal open={open} onClose={onClose} size="small">
      <Modal.Header>
        Shopping Bag
        <button type="button" className="cart-close" aria-label="Close shopping bag" onClick={onClose}>
          <SvgIcon name="times" />
        </button>
      </Modal.Header>
      <Modal.Content>
        {cartCount === 0 ? (
          <p>Your cart is empty</p>
        ) : (
          <>
            <List divided relaxed>
              {Object.values(cartDetails).map((item) => (
                <List.Item key={item.id}>
                  <List.Content floated="right">
                    <Button icon size="mini" aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.id)}>
                      <SvgIcon name="trash" />
                    </Button>
                  </List.Content>
                  <List.Content>
                    <List.Header>{item.name}</List.Header>
                    <List.Description>
                      ${(item.price / 100).toFixed(2)} x
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, e.target.value)}
                        style={{ width: '60px', margin: '0 0.5rem' }}
                        size="mini"
                      />
                    </List.Description>
                  </List.Content>
                </List.Item>
              ))}
            </List>
            <Header as="h3" style={{ marginTop: '1rem' }}>
              Total: ${(totalPrice / 100).toFixed(2)}
            </Header>
          </>
        )}
      </Modal.Content>
      <Modal.Actions>
        <Button onClick={onClose}>Continue Shopping</Button>
        <Button primary disabled={cartCount === 0} onClick={handleCheckout}>
          Checkout
        </Button>
      </Modal.Actions>
    </Modal>
  );
};

export default ShoppingCart;
